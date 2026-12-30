import mongoose from 'mongoose';

export async function connectDB(uri) {
  const target = uri || process.env.MONGODB_URI;
  if (!target) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(target);
  return mongoose.connection;
}
