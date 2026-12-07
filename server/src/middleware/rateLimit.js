import rateLimit from 'express-rate-limit';

function jsonLimiter({ windowMs, limit, message, keyGenerator }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    ...(keyGenerator ? { keyGenerator } : {}),
    handler: (_req, res) => {
      res.status(429).json({ success: false, message });
    },
  });
}

export const authLimiter = jsonLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: 'Trop de tentatives. Réessayez dans quelques minutes.',
});

export const contentLimiter = jsonLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  message: 'Trop de requêtes. Réessayez dans quelques minutes.',
});

export const assistantLimiter = jsonLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  message: 'Limite de questions à l’assistant atteinte. Réessaie dans quelques minutes.',
  keyGenerator: (req) => req.user?.id || 'anonymous',
});

export const factCheckLimiter = jsonLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 15,
  message: 'Limite d’analyses de vérification atteinte. Réessaie dans quelques minutes.',
  keyGenerator: (req) => req.user?.id || 'anonymous',
});

export const quizAttemptLimiter = jsonLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  message: 'Trop de tentatives de quiz. Réessaie dans quelques minutes.',
  keyGenerator: (req) => req.user?.id || 'anonymous',
});

export const feedbackLimiter = jsonLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: 'Trop de signalements. Réessaie dans quelques minutes.',
});
