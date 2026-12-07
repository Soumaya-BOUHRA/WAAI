import { Router } from 'express';
import {
  createInstitution,
  deleteInstitution,
  getInstitutionBySlug,
  listInstitutions,
  updateInstitution,
  updateInstitutionVerification,
} from '../controllers/institutionController.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/objectId.js';
import { contentLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  createInstitutionSchema,
  institutionQuerySchema,
  institutionSlugParamsSchema,
  institutionVerificationSchema,
  updateInstitutionSchema,
} from '../validators/institutionValidators.js';

const router = Router();

router.get(
  '/',
  optionalAuth,
  validate(institutionQuerySchema, 'query'),
  listInstitutions,
);

router.get(
  '/:slug',
  optionalAuth,
  validate(institutionSlugParamsSchema, 'params'),
  getInstitutionBySlug,
);

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  contentLimiter,
  validate(createInstitutionSchema),
  createInstitution,
);

router.put(
  '/:id',
  requireAuth,
  requireRole('admin'),
  contentLimiter,
  validateObjectId('id'),
  validate(updateInstitutionSchema),
  updateInstitution,
);

router.patch(
  '/:id/verification',
  requireAuth,
  requireRole('admin'),
  contentLimiter,
  validateObjectId('id'),
  validate(institutionVerificationSchema),
  updateInstitutionVerification,
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  contentLimiter,
  validateObjectId('id'),
  deleteInstitution,
);

export default router;
