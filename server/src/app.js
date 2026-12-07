
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env, isProduction } from './config/env.js';
import { connectDB } from './config/db.js';
import { asyncHandler } from './utils/asyncHandler.js';
import { errorHandler, notFound } from './middleware/error.js';

import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import lessonRoutes from './routes/lessonRoutes.js';
import assistantRoutes from './routes/assistantRoutes.js';
import factCheckRoutes from './routes/factCheckRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import meRoutes from './routes/meRoutes.js';
import institutionRoutes from './routes/institutionRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigins = new Set(env.CLIENT_URLS);
const localDevOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      if (!isProduction && localDevOrigin.test(origin)) {
        return callback(null, true);
      }

      console.warn(
        `[WAAI] CORS : origine refusée ${origin}. Origines autorisées : ${env.CLIENT_URLS.join(', ')}`,
      );
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  }),
);

app.use(express.json({ limit: '100kb' }));

// Route racine
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'WAAI API is running successfully 🚀',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      lessons: '/api/lessons',
      institutions: '/api/institutions',
      assistant: '/api/assistant',
    },
  });
});

app.use('/api/health', healthRoutes);

const ensureDatabase = asyncHandler(async (_req, _res, next) => {
  await connectDB();
  next();
});

app.use('/api', ensureDatabase);

app.use('/api/auth', authRoutes);
app.use('/api/me', meRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/factcheck', factCheckRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/institutions', institutionRoutes);
app.use('/api/feedback', feedbackRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

