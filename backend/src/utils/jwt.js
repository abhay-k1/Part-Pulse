import jwt from 'jsonwebtoken';
import { randomUUID, createHash } from 'node:crypto';
import { env } from '../config/env.js';

const ISSUER = 'partpulse';
const ACCESS_AUDIENCE = 'partpulse:access';
const REFRESH_AUDIENCE = 'partpulse:refresh';

/**
 * Issues a short-lived access token (15m) and rotating refresh token (7d).
 * @param {{ id: string, role: string, organizationId?: string | null }} subject
 * @returns {{ accessToken: string, refreshToken: string }}
 */
export function issueTokens(subject) {
  const payload = {
    sub: String(subject.id),
    role: subject.role,
    orgId: subject.organizationId || null,
  };

  const accessToken = jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
    algorithm: 'HS256',
    expiresIn: '15m',
    issuer: ISSUER,
    audience: ACCESS_AUDIENCE,
    jwtid: randomUUID(),
  });

  const refreshToken = jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
    issuer: ISSUER,
    audience: REFRESH_AUDIENCE,
    jwtid: randomUUID(),
  });

  return { accessToken, refreshToken };
}

/**
 * Verifies an access JWT.
 * @param {string} token
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
    algorithms: ['HS256'],
    issuer: ISSUER,
    audience: ACCESS_AUDIENCE,
  });
}

/**
 * Verifies a refresh JWT.
 * @param {string} token
 */
export function verifyRefreshToken(token) {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET, {
    algorithms: ['HS256'],
    issuer: ISSUER,
    audience: REFRESH_AUDIENCE,
  });
}

/**
 * Hashes a refresh token with SHA-256 before storing in persistence.
 * @param {string} token
 * @returns {string}
 */
export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}
