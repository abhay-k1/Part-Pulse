import mongoose from 'mongoose';
import { env } from './env.js';
import { getSupabaseClient } from './supabase.js';

let connectedToMongo = false;

/**
 * Connects to Supabase (if URL + key configured), MongoDB (if MONGODB_URI configured),
 * or runs in seeded in-memory mode for zero-setup local/hackathon demos.
 * @returns {Promise<{ mode: 'supabase' | 'mongodb' | 'memory' }>}
 */
export async function connectDB() {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from('factories').select('id').limit(1);
      if (!error) {
        return { mode: 'supabase' };
      }
      console.warn('[PartPulse] Supabase configured but schema query failed:', error.message);
    } catch (err) {
      console.warn('[PartPulse] Supabase connection check failed, falling back:', err.message);
    }
  }

  if (!env.MONGODB_URI) {
    connectedToMongo = false;
    return { mode: 'memory' };
  }

  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );

  connectedToMongo = true;
  return { mode: 'mongodb' };
}

/**
 * Closes any active MongoDB connection during graceful shutdown.
 * @returns {Promise<void>}
 */
export async function disconnectDB() {
  if (connectedToMongo && mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    connectedToMongo = false;
  }
}

export function isMongoConnected() {
  return connectedToMongo;
}
