import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { hashToken, issueTokens, verifyRefreshToken } from '../utils/jwt.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
  rotateRefreshTokenHash,
  setRefreshTokenHash,
} from '../repositories/user.repository.js';

// Precomputed dummy hash to equalize timing when login email does not exist
const DUMMY_HASH = bcrypt.hashSync('partpulse-timing-equalizer', 10);

function toPublicUser(user) {
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId || null,
    organizationName: user.organizationName || '',
    createdAt: user.createdAt,
  };
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'strict',
    secure: env.isProduction,
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export async function register(req, res) {
  const { name, email, password, role = 'factory', organizationName = '' } = req.body;
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new AppError(409, 'An account with this email already exists', [
      { field: 'email', message: 'An account with this email already exists' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({
    name,
    email,
    passwordHash,
    role,
    organizationId: role === 'supplier' ? 'sup-kulkarni' : 'fac-bhosale',
    organizationName:
      organizationName ||
      (role === 'supplier' ? 'Partner Supplier' : 'Bhosale Auto Components · Plant 2'),
  });

  const { accessToken, refreshToken } = issueTokens(user);
  await setRefreshTokenHash(user.id, hashToken(refreshToken));

  res.cookie('refreshToken', refreshToken, cookieOptions());
  return sendSuccess(res, 201, 'Account registered', {
    user: toPublicUser(user),
    accessToken,
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await findUserByEmail(email);
  const passwordMatches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  if (!user || !passwordMatches) {
    throw new AppError(401, 'Invalid credentials');
  }

  const { accessToken, refreshToken } = issueTokens(user);
  await setRefreshTokenHash(user.id, hashToken(refreshToken));

  res.cookie('refreshToken', refreshToken, cookieOptions());
  return sendSuccess(res, 200, 'Signed in', {
    user: toPublicUser(user),
    accessToken,
  });
}

export async function refresh(req, res) {
  const token = req.cookies?.refreshToken;
  if (!token) {
    throw new AppError(401, 'Refresh token missing');
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token');
  }

  const incomingHash = hashToken(token);
  const user = await findUserById(payload.sub);
  if (!user) {
    throw new AppError(401, 'Session invalid');
  }

  const { accessToken, refreshToken: nextRefreshToken } = issueTokens(user);
  const rotated = await rotateRefreshTokenHash(user.id, incomingHash, hashToken(nextRefreshToken));

  if (!rotated) {
    // Replay detected or concurrent rotation consumed this token; revoke active session
    await setRefreshTokenHash(user.id, null);
    res.clearCookie('refreshToken', { ...cookieOptions(), maxAge: undefined });
    throw new AppError(401, 'Refresh token already consumed');
  }

  res.cookie('refreshToken', nextRefreshToken, cookieOptions());
  return sendSuccess(res, 200, 'Session refreshed', {
    user: toPublicUser(user),
    accessToken,
  });
}

export async function logout(req, res) {
  const token = req.cookies?.refreshToken;
  res.clearCookie('refreshToken', { ...cookieOptions(), maxAge: undefined });

  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await setRefreshTokenHash(payload.sub, null);
    } catch {
      throw new AppError(401, 'Invalid refresh token');
    }
  }

  return sendSuccess(res, 200, 'Signed out', {});
}

export async function me(req, res) {
  return sendSuccess(res, 200, 'Current user', {
    user: toPublicUser(req.user),
  });
}
