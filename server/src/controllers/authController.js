import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env, isProduction } from '../config/env.js';
import User from '../models/User.js';
import PasswordReset from '../models/PasswordReset.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicUser } from '../utils/sanitize.js';
import { verifyGoogleCredential, isGoogleConfigured } from '../services/googleAuth.js';
import { sendPasswordResetEmail, isEmailConfigured } from '../services/emailService.js';

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN },
  );
}

function defaultDisplayName(name) {
  const chars = Array.from(name);
  return chars.length <= 40 ? name : chars.slice(0, 40).join('').trim();
}

function splitFullName(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  };
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export const register = asyncHandler(async (req, res) => {
  const {
    name,
    firstName,
    lastName,
    displayName,
    email,
    password,
    language,
    acceptTerms,
  } = req.body;

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw ApiError.conflict('Un compte existe déjà avec cet email.');
  }

  const split = splitFullName(name || '');
  const resolvedFirstName = firstName || split.firstName;
  const resolvedLastName = lastName || split.lastName;
  const fullName = `${resolvedFirstName} ${resolvedLastName}`.trim();

  if (!fullName) {
    throw ApiError.badRequest('Le prénom et le nom sont requis.');
  }

  const user = await User.create({
    name: fullName,
    firstName: resolvedFirstName,
    lastName: resolvedLastName,
    displayName: displayName || defaultDisplayName(fullName),
    email,
    password,
    role: 'citizen',
    language: language || 'ar',
    provider: 'local',
    termsAcceptedAt: acceptTerms ? new Date() : null,
  });

  const token = signToken(user);

  res.status(201).json({
    success: true,
    data: { user: publicUser(user), token },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user || !user.password) {
    throw ApiError.unauthorized('Email ou mot de passe incorrect.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Email ou mot de passe incorrect.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);

  res.json({
    success: true,
    data: { user: publicUser(user), token },
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential, language } = req.body;
  const google = await verifyGoogleCredential(credential);

  let user = await User.findOne({ googleId: google.sub });

  if (!user) {
    const byEmail = await User.findOne({ email: google.email });

    if (byEmail) {
      if (byEmail.googleId && byEmail.googleId !== google.sub) {
        throw ApiError.conflict(
          'Cet email est déjà associé à un autre compte Google.',
        );
      }

      byEmail.googleId = google.sub;
      if (!byEmail.avatarUrl && google.picture) byEmail.avatarUrl = google.picture;
      if (!byEmail.firstName && google.firstName) byEmail.firstName = google.firstName;
      if (!byEmail.lastName && google.lastName) byEmail.lastName = google.lastName;
      byEmail.lastLoginAt = new Date();
      await byEmail.save();
      user = byEmail;
    } else {
      const fullName =
        google.name ||
        `${google.firstName} ${google.lastName}`.trim() ||
        google.email.split('@')[0];
      const split = splitFullName(fullName);

      try {
        user = await User.create({
          name: fullName,
          firstName: google.firstName || split.firstName,
          lastName: google.lastName || split.lastName,
          displayName: defaultDisplayName(fullName),
          email: google.email,
          provider: 'google',
          googleId: google.sub,
          avatarUrl: google.picture,
          language: language || 'fr',
          lastLoginAt: new Date(),
          termsAcceptedAt: new Date(),
        });
      } catch (error) {
        if (error?.code === 11000) {
          user = await User.findOne({ email: google.email });
          if (!user) throw error;
          if (!user.googleId) {
            user.googleId = google.sub;
            await user.save();
          }
        } else {
          throw error;
        }
      }
    }
  } else {
    user.lastLoginAt = new Date();
    if (!user.avatarUrl && google.picture) user.avatarUrl = google.picture;
    await user.save();
  }

  const token = signToken(user);

  res.json({
    success: true,
    data: { user: publicUser(user), token },
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: publicUser(req.user) },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  const { firstName, lastName, displayName, bio, language, avatarUrl } = req.body;

  if (firstName !== undefined) user.firstName = firstName;
  if (lastName !== undefined) user.lastName = lastName;
  if (displayName !== undefined) user.displayName = displayName;
  if (bio !== undefined) user.bio = bio;
  if (language !== undefined) user.language = language;
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

  if (firstName !== undefined || lastName !== undefined) {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    if (fullName) user.name = fullName;
  }

  await user.save();

  res.json({
    success: true,
    data: { user: publicUser(user) },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    throw ApiError.notFound('Compte introuvable.');
  }

  if (user.password) {
    if (!currentPassword) {
      throw ApiError.badRequest('Le mot de passe actuel est requis.');
    }
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw ApiError.unauthorized('Le mot de passe actuel est incorrect.');
    }
  }

  user.password = newPassword;
  await user.save();

  await PasswordReset.deleteMany({ user: user._id, usedAt: null });

  res.json({
    success: true,
    data: { updated: true },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const genericMessage =
    'Si un compte correspond à cet email, un lien de réinitialisation a été généré.';

  const user = await User.findOne({ email }).select('+password');
  let devResetUrl;

  if (user && user.password) {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(token);
    const expiresAt = new Date(
      Date.now() + env.PASSWORD_RESET_TTL_MINUTES * 60 * 1000,
    );

    await PasswordReset.deleteMany({ user: user._id, usedAt: null });
    await PasswordReset.create({ user: user._id, tokenHash, expiresAt });

    const resetUrl = `${env.CLIENT_URL.replace(/\/$/, '')}/reset-password/${token}`;
    const result = await sendPasswordResetEmail({
      to: user.email,
      resetUrl,
    });

    if (!isProduction && !result.delivered) {
      devResetUrl = resetUrl;
    }
  }

  res.json({
    success: true,
    data: {
      message: genericMessage,
      emailConfigured: isEmailConfigured(),
      ...(devResetUrl ? { devResetUrl } : {}),
    },
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = hashToken(token);

  const reset = await PasswordReset.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!reset) {
    throw ApiError.badRequest(
      'Ce lien de réinitialisation est invalide ou a expiré.',
    );
  }

  const user = await User.findById(reset.user);
  if (!user) {
    throw ApiError.badRequest(
      'Ce lien de réinitialisation est invalide ou a expiré.',
    );
  }

  user.password = password;
  await user.save();

  reset.usedAt = new Date();
  await reset.save();
  await PasswordReset.deleteMany({
    user: user._id,
    _id: { $ne: reset._id },
    usedAt: null,
  });

  const authToken = signToken(user);

  res.json({
    success: true,
    data: { user: publicUser(user), token: authToken },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: { loggedOut: true },
  });
});

export const getAuthConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      googleEnabled: isGoogleConfigured(),
      googleClientId: isGoogleConfigured() ? env.GOOGLE_CLIENT_ID : null,
      emailConfigured: isEmailConfigured(),
    },
  });
});
