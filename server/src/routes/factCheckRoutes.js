import { Router } from 'express';
import {
  createFactCheck,
  getFactCheck,
  listFactChecks,
} from '../controllers/factCheckController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';
import { factCheckLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  factCheckAskSchema,
  factCheckQuerySchema,
} from '../validators/factCheckValidators.js';

const router = Router();

router.post(
  '/',
  requireAuth,
  factCheckLimiter,
  validate(factCheckAskSchema),
  createFactCheck,
);

router.get('/', requireAuth, validate(factCheckQuerySchema, 'query'), listFactChecks);

router.get('/:id', requireAuth, validateObjectId('id'), getFactCheck);

export default router;
