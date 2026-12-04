import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { config } from '../config/config';

export type LogLevel = 'info' | 'warn' | 'error' | 'audit';

export interface SystemAlert {
  id: string;
  timestamp: string;
  level: 'warn' | 'error';
  category: string;
  message: string;
  requestId?: string;
}

const MAX_RECENT_ALERTS = 50;

export const telemetryMetrics = {
  startedAt: new Date().toISOString(),
  totalRequests: 0,
  status2xx: 0,
  status4xx: 0,
  status5xx: 0,
  authFailures: 0,
  rateLimitHits: 0,
  totalLatencyMs: 0,
  recentAlerts: [] as SystemAlert[],
};

export function recordAlert(
  level: 'warn' | 'error',
  category: string,
  message: string,
  requestId?: string
): void {
  const alert: SystemAlert = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    level,
    category,
    message,
    requestId,
  };
  telemetryMetrics.recentAlerts.unshift(alert);
  if (telemetryMetrics.recentAlerts.length > MAX_RECENT_ALERTS) {
    telemetryMetrics.recentAlerts.length = MAX_RECENT_ALERTS;
  }
}

function formatLog(level: LogLevel, message: string, meta?: Record<string, unknown>): string {
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    ...(meta || {}),
  };

  if (config.isProd) {
    return JSON.stringify(entry);
  }

  const metaStr = meta && Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
  return `[${entry.ts}] [${level.toUpperCase()}] ${message}${metaStr}`;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    if (config.nodeEnv !== 'test') {
      console.log(formatLog('info', message, meta));
    }
  },
  warn(message: string, meta?: Record<string, unknown>) {
    recordAlert('warn', String(meta?.category || 'SYSTEM'), message, meta?.requestId as string | undefined);
    if (config.nodeEnv !== 'test') {
      console.warn(formatLog('warn', message, meta));
    }
  },
  error(message: string, meta?: Record<string, unknown>) {
    recordAlert('error', String(meta?.category || 'ERROR'), message, meta?.requestId as string | undefined);
    if (config.nodeEnv !== 'test') {
      console.error(formatLog('error', message, meta));
    }
  },
  audit(message: string, meta?: Record<string, unknown>) {
    if (config.nodeEnv !== 'test') {
      console.log(formatLog('audit', message, meta));
    }
  },
};

export interface TracedRequest extends Request {
  requestId?: string;
}

export const requestLogger = (req: TracedRequest, res: Response, next: NextFunction): void => {
  const requestId = (req.headers['x-request-id'] as string) || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    telemetryMetrics.totalRequests += 1;
    telemetryMetrics.totalLatencyMs += durationMs;

    const status = res.statusCode;
    if (status >= 500) {
      telemetryMetrics.status5xx += 1;
      recordAlert('error', 'HTTP_5XX', `${req.method} ${req.originalUrl} -> ${status}`, requestId);
    } else if (status >= 400) {
      telemetryMetrics.status4xx += 1;
      if (status === 401 || status === 403) {
        telemetryMetrics.authFailures += 1;
      } else if (status === 429) {
        telemetryMetrics.rateLimitHits += 1;
        recordAlert('warn', 'RATE_LIMIT', `Rate limit exceeded on ${req.method} ${req.originalUrl}`, requestId);
      }
    } else {
      telemetryMetrics.status2xx += 1;
    }

    if (req.originalUrl !== '/health' && req.originalUrl !== '/api/health') {
      logger.info(`${req.method} ${req.originalUrl}`, {
        requestId,
        status,
        latencyMs: Number(durationMs.toFixed(1)),
        ip: req.ip,
        userId: (req as any).user?._id?.toString(),
        role: (req as any).user?.role,
      });
    }
  });

  next();
};
