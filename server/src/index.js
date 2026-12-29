import mongoose from 'mongoose';
import { createApp } from './app.js';

const { MONGODB_URI, JWT_SECRET, PORT = 4000 } = process.env;

let dbReady;

async function connectDb() {
  if (mongoose.connection.readyState === 1) return;
  if (!MONGODB_URI || !JWT_SECRET) {
    throw new Error('Set MONGODB_URI and JWT_SECRET environment variables.');
  }
  dbReady ??= mongoose.connect(MONGODB_URI).catch((error) => {
    dbReady = undefined;
    throw error;
  });
  await dbReady;
}

// When imported by Vercel as a serverless function, ensure MongoDB connects before /api routes.
const app = createApp(
  process.env.VERCEL
    ? {
        beforeApi: async (req, res, next) => {
          try {
            await connectDb();
            next();
          } catch (error) {
            next(error);
          }
        },
      }
    : {}
);

if (!process.env.VERCEL) {
  if (!MONGODB_URI || !JWT_SECRET) {
    console.error('Set MONGODB_URI and JWT_SECRET. Copy .env.example to .env to start.');
    process.exit(1);
  }
  await connectDb();
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}

export default app;
