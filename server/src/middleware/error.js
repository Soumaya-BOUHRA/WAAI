import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { isProduction } from '../config/env.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route introuvable : ${req.method} ${req.originalUrl}`));
}

function formatZodIssues(error) {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = 500;
  let message = 'Erreur interne du serveur.';
  let details;

  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
    details = error.details;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Données invalides.';
    details = formatZodIssues(error);
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Données invalides.';
    details = Object.values(error.errors).map((item) => ({
      path: item.path,
      message: item.message,
    }));
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = 'Identifiant invalide.';
  } else if (error?.code === 11000) {
    statusCode = 409;
    message = 'Cette ressource existe déjà.';
    const fields = Object.keys(error.keyPattern || {});
    if (fields.includes('email')) {
      message = 'Un compte existe déjà avec cet email.';
    }
  } else if (error?.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Requête trop volumineuse.';
  } else if (error?.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Corps JSON invalide.';
  } else if (error?.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token d’authentification invalide.';
  } else if (error?.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expirée. Reconnectez-vous.';
  }

  if (statusCode >= 500) {
    console.error('[WAAI] Erreur non gérée :', error);
    if (!isProduction && error?.message) {
      details = { message: error.message };
    }
  }

  const body = { success: false, message };
  if (details) {
    body.details = details;
  }

  res.status(statusCode).json(body);
}
