import mongoose from 'mongoose';
import { env } from './env.js';

const globalForMongoose = globalThis;

if (!globalForMongoose.__waaiMongoose) {
  globalForMongoose.__waaiMongoose = { conn: null, promise: null };
}

const cached = globalForMongoose.__waaiMongoose;

mongoose.set('strictQuery', true);

export async function connectDB(uri = env.MONGODB_URI) {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}

export function getDbStatus() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState] ?? 'unknown';
}

export async function disconnectDB() {
  cached.conn = null;
  cached.promise = null;
  await mongoose.disconnect();
}
