import { Router } from 'express';
import { createFeedback, listFeedback } from '../controllers/feedbackController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { feedbackLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { feedbackSchema } from '../validators/institutionValidators.js';

const router = Router();

router.post('/', feedbackLimiter, validate(feedbackSchema), createFeedback);

router.get('/', requireAuth, requireRole('admin'), listFeedback);

export default router;
