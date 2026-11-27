import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicUser } from '../utils/sanitize.js';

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

export const register = asyncHandler(async (req, res) => {
  const { name, displayName, email, password, language } = req.body;

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw ApiError.conflict('Un compte existe déjà avec cet email.');
  }

  const user = await User.create({
    name,
    displayName: displayName || defaultDisplayName(name),
    email,
    password,
    role: 'citizen',
    language: language || 'ar',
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

  if (!user) {
    throw ApiError.unauthorized('Email ou mot de passe incorrect.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Email ou mot de passe incorrect.');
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
