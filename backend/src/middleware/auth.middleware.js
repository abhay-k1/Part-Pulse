import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { findUserById } from '../repositories/user.repository.js';

/**
 * Requires a valid Bearer access JWT and verifies the user still exists.
 */
export async function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Authentication required'));
  }

  try {
    const payload = verifyAccessToken(token);
    const user = await findUserById(payload.sub);
    if (!user) {
      return next(new AppError(401, 'Authentication required'));
    }
    req.user = user;
    return next();
  } catch {
    return next(new AppError(401, 'Invalid or expired access token'));
  }
}
