import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function extractBearerToken(header) {
  if (typeof header !== 'string') {
    return null;
  }

  const [scheme, token] = header.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) {
    return null;
  }

  return token.trim();
}

function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw ApiError.unauthorized('Session expirée. Reconnectez-vous.');
    }
    throw ApiError.unauthorized('Token d’authentification invalide.');
  }
}

async function resolveUser(payload) {
  if (!payload || typeof payload.sub !== 'string') {
    throw ApiError.unauthorized('Token d’authentification invalide.');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw ApiError.unauthorized('Compte introuvable ou supprimé.');
  }

  return user;
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req.headers.authorization);

  if (!token) {
    throw ApiError.unauthorized('Token d’authentification manquant.');
  }

  req.user = await resolveUser(verifyToken(token));
  return next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req.headers.authorization);

  if (!token) {
    return next();
  }

  req.user = await resolveUser(verifyToken(token));
  return next();
});

export function requireRole(...allowedRoles) {
  return function checkRole(req, _res, next) {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentification requise.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('Vous n’avez pas les droits nécessaires.'));
    }

    return next();
  };
}
