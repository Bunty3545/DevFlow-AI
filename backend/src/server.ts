import express, { Request, Response } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { config } from './config/config';
import { connectDB } from './config/db';
import { isMemoryMode } from './config/memoryStore';
import { seedDatabase } from './seed/seedData';
import { apiLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { securityHeaders } from './middleware/securityHeaders';
import { sanitizeInputs } from './middleware/validate';
import { authenticate } from './middleware/auth';
import { authorizeRoles } from './middleware/roleCheck';
import { logger, requestLogger, telemetryMetrics } from './utils/logger';

// Import Routes
import authRoutes from './routes/authRoutes';
import projectRoutes from './routes/projectRoutes';
import monitoringRoutes from './routes/monitoringRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import aiRoutes from './routes/aiRoutes';
import issueRoutes from './routes/issueRoutes';
import milestoneRoutes from './routes/milestoneRoutes';
import financialRoutes from './routes/financialRoutes';
import reportRoutes from './routes/reportRoutes';
import userRoutes from './routes/userRoutes';
import settingsRoutes from './routes/settingsRoutes';

const app = express();

// Trust proxy when running behind reverse proxy / custom domain TLS terminator
app.set('trust proxy', 1);

// Defensive Security Headers & Request Correlation Logging
app.use(securityHeaders);
app.use(requestLogger);

// CORS Policy
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || !config.isProd) {
        return callback(null, true);
      }
      if (config.allowedOrigins.includes('*') || config.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not permitted by CORS policy'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeInputs);

// Global API rate limiter
app.use('/api', apiLimiter);

// Health Check Endpoint (Root + /api/health)
const healthResponse = (_req: Request, res: Response) => {
  const mem = process.memoryUsage();
  res.status(200).json({
    status: 'healthy',
    service: 'DevFlow AI Backend API',
    version: '2.4.0',
    environment: config.nodeEnv,
    database: isMemoryMode
      ? 'embedded-in-memory'
      : mongoose.connection.readyState === 1
      ? 'mongodb-connected'
      : 'disconnected',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: Math.round(mem.rss / 1024 / 1024),
  });
};

app.get('/health', healthResponse);
app.get('/api/health', healthResponse);

// Admin-only Operational Telemetry & Alert Feed
app.get('/api/telemetry', authenticate, authorizeRoles('admin'), (_req: Request, res: Response) => {
  const avgLatencyMs =
    telemetryMetrics.totalRequests > 0
      ? Number((telemetryMetrics.totalLatencyMs / telemetryMetrics.totalRequests).toFixed(2))
      : 0;
  const errorRatePercent =
    telemetryMetrics.totalRequests > 0
      ? Number(((telemetryMetrics.status5xx / telemetryMetrics.totalRequests) * 100).toFixed(2))
      : 0;

  res.status(200).json({
    success: true,
    data: {
      startedAt: telemetryMetrics.startedAt,
      uptimeSeconds: Math.round(process.uptime()),
      totalRequests: telemetryMetrics.totalRequests,
      statusCounts: {
        '2xx': telemetryMetrics.status2xx,
        '4xx': telemetryMetrics.status4xx,
        '5xx': telemetryMetrics.status5xx,
      },
      authFailures: telemetryMetrics.authFailures,
      rateLimitHits: telemetryMetrics.rateLimitHits,
      avgLatencyMs,
      errorRatePercent,
      recentAlerts: telemetryMetrics.recentAlerts,
    },
  });
});

// Mount API Modules
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/financials', financialRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingsRoutes);

// Explicit 404 handler for unknown routes + centralized error handler
app.use('/api', notFoundHandler);
app.use(errorHandler);

let initialized = false;
export const initializeBackend = async (): Promise<void> => {
  if (initialized) return;
  await connectDB();
  await seedDatabase();
  initialized = true;
};

const startServer = async () => {
  try {
    await initializeBackend();

    app.listen(config.port, () => {
      logger.info('DevFlow AI Backend started', {
        port: config.port,
        env: config.nodeEnv,
        healthUrl: `http://localhost:${config.port}/health`,
      });
    });
  } catch (error) {
    logger.error('Failed to start DevFlow AI server', {
      category: 'STARTUP_FAILURE',
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
};

if (require.main === module && process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
