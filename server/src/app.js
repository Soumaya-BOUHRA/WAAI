import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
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

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  }),
);
app.use(express.json({ limit: '100kb' }));

app.use('/api/health', healthRoutes);

const ensureDatabase = asyncHandler(async (_req, _res, next) => {
  await connectDB();
  next();
});
app.use('/api', ensureDatabase);

app.use('/api/auth', authRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/factcheck', factCheckRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/stats', statsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
