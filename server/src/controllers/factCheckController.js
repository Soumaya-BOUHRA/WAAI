import { env } from '../config/env.js';
import FactCheck from '../models/FactCheck.js';
import { analyzeFactCheck, assertAiConfigured } from '../services/aiService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { factCheckDisclaimer } from '../utils/factCheckDisclaimer.js';
import { sanitizeUserText } from '../utils/sanitize.js';

function withDisclaimer(factCheck) {
  return {
    ...factCheck,
    disclaimer: factCheckDisclaimer(factCheck.language),
  };
}

export const createFactCheck = asyncHandler(async (req, res) => {
  assertAiConfigured();

  const language = req.body.language || req.user.language || 'ar';
  const maxContentChars = Math.max(200, Math.min(env.AI_MAX_INPUT_CHARS, 6000));
  const content = sanitizeUserText(req.body.content, maxContentChars);

  if (content.length < 10) {
    throw ApiError.badRequest('Le texte à analyser est trop court après nettoyage.');
  }

  const { result, usage, warnings } = await analyzeFactCheck({ content, language });

  const factCheck = await FactCheck.create({
    user: req.user._id,
    content,
    language,
    result,
  });

  res.status(201).json({
    success: true,
    data: {
      factCheck: withDisclaimer(factCheck.toObject()),
      usage,
      warnings,
    },
  });
});

export const listFactChecks = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const filter = { user: req.user._id };

  const [total, factChecks] = await Promise.all([
    FactCheck.countDocuments(filter),
    FactCheck.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      factChecks: factChecks.map(withDisclaimer),
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

export const getFactCheck = asyncHandler(async (req, res) => {
  const factCheck = await FactCheck.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).lean();

  if (!factCheck) {
    throw ApiError.notFound('Analyse de vérification introuvable.');
  }

  res.json({
    success: true,
    data: { factCheck: withDisclaimer(factCheck) },
  });
});
