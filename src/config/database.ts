import mongoose from 'mongoose';

export async function connectToDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  const databaseName = process.env.DATABASE_NAME;

  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (!databaseName) {
    throw new Error('DATABASE_NAME is not configured');
  }

  await mongoose.connect(uri, { dbName: databaseName });
}
