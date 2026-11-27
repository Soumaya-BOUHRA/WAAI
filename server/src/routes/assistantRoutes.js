import { Router } from 'express';
import { askAssistant } from '../controllers/assistantController.js';
import { requireAuth } from '../middleware/auth.js';
import { assistantLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { assistantAskSchema } from '../validators/assistantValidators.js';

const router = Router();

router.post('/ask', requireAuth, assistantLimiter, validate(assistantAskSchema), askAssistant);

export default router;
