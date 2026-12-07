import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  getAuthConfig,
  googleAuth,
  login,
  logout,
  me,
  register,
  resetPassword,
  updateProfile,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  googleAuthSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/authValidators.js';

const router = Router();

router.get('/config', getAuthConfig);

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/google', authLimiter, validate(googleAuthSchema), googleAuth);
router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  resetPassword,
);

router.get('/me', requireAuth, me);
router.patch(
  '/profile',
  requireAuth,
  validate(updateProfileSchema),
  updateProfile,
);
router.post(
  '/change-password',
  requireAuth,
  authLimiter,
  validate(changePasswordSchema),
  changePassword,
);
router.post('/logout', requireAuth, logout);

export default router;
