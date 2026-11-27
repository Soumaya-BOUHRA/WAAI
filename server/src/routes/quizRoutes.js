import { Router } from 'express';
import {
  getQuiz,
  listQuizzes,
  submitAttempt,
} from '../controllers/quizController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';
import { quizAttemptLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { quizAttemptSchema, quizQuerySchema } from '../validators/quizValidators.js';

const router = Router();

router.get('/', validate(quizQuerySchema, 'query'), listQuizzes);
router.get('/:id', validateObjectId('id'), getQuiz);
router.post(
  '/:id/attempt',
  requireAuth,
  quizAttemptLimiter,
  validateObjectId('id'),
  validate(quizAttemptSchema),
  submitAttempt,
);

export default router;
