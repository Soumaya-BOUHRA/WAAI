import { Router } from 'express';
import {
  addFavorite,
  completeLesson,
  getJourney,
  getMyAchievements,
  getMyLessons,
  getMyQuizzes,
  getOverview,
  listFavorites,
  removeFavorite,
  viewLesson,
} from '../controllers/meController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';
import { contentLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.use(requireAuth);

router.get('/overview', getOverview);
router.get('/journey', getJourney);
router.get('/lessons', getMyLessons);
router.get('/quizzes', getMyQuizzes);
router.get('/achievements', getMyAchievements);

router.get('/favorites', listFavorites);
router.post(
  '/favorites/:lessonId',
  contentLimiter,
  validateObjectId('lessonId'),
  addFavorite,
);
router.delete(
  '/favorites/:lessonId',
  contentLimiter,
  validateObjectId('lessonId'),
  removeFavorite,
);

router.post(
  '/lessons/:lessonId/complete',
  contentLimiter,
  validateObjectId('lessonId'),
  completeLesson,
);
router.post(
  '/lessons/:lessonId/view',
  contentLimiter,
  validateObjectId('lessonId'),
  viewLesson,
);

export default router;
