import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

function resolveJwtSecret(): string {
  const envSecret = (process.env.JWT_SECRET || '').trim();
  const insecurePlaceholders = new Set([
    '',
    'your_jwt_secret',
    'secret',
    'changeme',
    'infrawatch_super_secure_jwt_secret_capstone_2026',
    'devflow_super_secure_jwt_secret_capstone_2026',
  ]);

  if (isProd) {
    if (!envSecret || insecurePlaceholders.has(envSecret) || envSecret.length < 32) {
      throw new Error(
        '[Config] FATAL: JWT_SECRET must be set to a strong, non-default secret (>= 32 characters) in production.'
      );
    }
    return envSecret;
  }

  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  // Ephemeral strong random secret for local development if none configured
  const ephemeral = crypto.randomBytes(32).toString('hex');
  if (nodeEnv !== 'test') {
    console.warn(
      '[Config] Warning: JWT_SECRET not set or too short. Generated ephemeral development secret for this process.'
    );
  }
  return ephemeral;
}

const rawAllowedOrigins = process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000';

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/infrawatch',
  jwtSecret: resolveJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  nodeEnv,
  isProd,
  allowedOrigins: rawAllowedOrigins
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  siteUrl: (process.env.SITE_URL || 'http://localhost:3000').trim(),
};
