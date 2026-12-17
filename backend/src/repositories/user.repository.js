import { randomUUID } from 'node:crypto';
import { getStore } from './store.js';

/**
 * Finds a user by normalized email.
 * @param {string} email
 */
export async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  return getStore().users.find((u) => u.email === normalized) || null;
}

/**
 * Finds a user by ID.
 * @param {string} id
 */
export async function findUserById(id) {
  return getStore().users.find((u) => u.id === String(id)) || null;
}

/**
 * Creates a new user record.
 * @param {{ name: string, email: string, passwordHash: string, role: string, organizationId?: string | null, organizationName?: string }} input
 */
export async function createUser(input) {
  const store = getStore();
  const user = {
    id: `usr-${randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: input.passwordHash,
    role: input.role || 'factory',
    organizationId: input.organizationId || null,
    organizationName: input.organizationName || '',
    refreshTokenHash: null,
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  return user;
}

/**
 * Sets the active hashed refresh token for a user.
 * @param {string} userId
 * @param {string | null} refreshTokenHash
 */
export async function setRefreshTokenHash(userId, refreshTokenHash) {
  const user = await findUserById(userId);
  if (!user) return null;
  user.refreshTokenHash = refreshTokenHash;
  return user;
}

/**
 * Atomically compares and swaps the stored refreshTokenHash to prevent replay attacks.
 * @param {string} userId
 * @param {string} expectedHash
 * @param {string} nextHash
 */
export async function rotateRefreshTokenHash(userId, expectedHash, nextHash) {
  const user = await findUserById(userId);
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== expectedHash) {
    return null;
  }
  user.refreshTokenHash = nextHash;
  return user;
}
