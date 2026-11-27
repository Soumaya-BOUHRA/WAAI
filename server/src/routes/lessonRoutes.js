import { Router } from 'express';
import {
  createLesson,
  deleteLesson,
  getLessonBySlug,
  listLessons,
  updateLesson,
} from '../controllers/lessonController.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';
import { contentLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  createLessonSchema,
  lessonQuerySchema,
  lessonSlugParamsSchema,
  updateLessonSchema,
} from '../validators/lessonValidators.js';

const router = Router();

router.get(
  '/',
  optionalAuth,
  validate(lessonQuerySchema, 'query'),
  listLessons,
);

router.get(
  '/:slug',
  optionalAuth,
  validate(lessonSlugParamsSchema, 'params'),
  getLessonBySlug,
);

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  contentLimiter,
  validate(createLessonSchema),
  createLesson,
);

router.put(
  '/:id',
  requireAuth,
  requireRole('admin'),
  contentLimiter,
  validateObjectId('id'),
  validate(updateLessonSchema),
  updateLesson,
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  contentLimiter,
  validateObjectId('id'),
  deleteLesson,
);

export default router;
