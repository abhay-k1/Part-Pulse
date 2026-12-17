import 'dotenv/config';
import { randomBytes } from 'node:crypto';

const NODE_ENV = process.env.NODE_ENV || 'development';
const isTest = NODE_ENV === 'test';
const isProduction = NODE_ENV === 'production';

function parsePort(raw, fallback = 5001) {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Invalid PORT: ${raw}`);
  }
  return parsed;
}

function parsePositiveInt(raw, fallback, name) {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`Invalid ${name}: ${raw}`);
  }
  return parsed;
}

function resolveSecret(envKey, devDefault) {
  const value = process.env[envKey]?.trim();
  if (value) {
    if (value.length < 32) {
      throw new Error(`${envKey} must be at least 32 characters long`);
    }
    return value;
  }
  if (isProduction) {
    throw new Error(`Missing required environment variable in production: ${envKey}`);
  }
  if (isTest) {
    return randomBytes(48).toString('hex');
  }
  return devDefault;
}

const accessSecret = resolveSecret(
  'ACCESS_TOKEN_SECRET',
  'partpulse-dev-access-secret-key-minimum-32-chars',
);
const refreshSecret = resolveSecret(
  'REFRESH_TOKEN_SECRET',
  'partpulse-dev-refresh-secret-key-minimum-32-chars',
);

if (accessSecret === refreshSecret) {
  throw new Error('ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be distinct');
}

const mongoUri = process.env.MONGODB_URI?.trim() || '';
if (mongoUri && !/^mongodb(\+srv)?:\/\/\S+$/.test(mongoUri)) {
  throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
}

const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '') || '';
if (supabaseUrl && !/^https?:\/\/\S+$/.test(supabaseUrl)) {
  throw new Error('SUPABASE_URL must start with http:// or https://');
}

const openaiBaseUrl = (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');

export const env = Object.freeze({
  NODE_ENV,
  isProduction,
  isTest,
  PORT: parsePort(process.env.PORT, 5001),
  MONGODB_URI: mongoUri,
  SUPABASE_URL: supabaseUrl,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY?.trim() || '',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '',
  ACCESS_TOKEN_SECRET: accessSecret,
  REFRESH_TOKEN_SECRET: refreshSecret,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY?.trim() || '',
  OPENAI_BASE_URL: openaiBaseUrl,
  OPENAI_VISION_MODEL: process.env.OPENAI_VISION_MODEL?.trim() || 'gpt-4o-mini',
  RING_WAIT_SECONDS: parsePositiveInt(process.env.RING_WAIT_SECONDS, 20, 'RING_WAIT_SECONDS'),
});
