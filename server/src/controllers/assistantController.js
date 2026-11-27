import { env } from '../config/env.js';
import { askCivicAssistant, assertAiConfigured } from '../services/aiService.js';
import { findRelevantLessons } from '../services/lessonSearchService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { detectGuardrail, REFUSALS } from '../utils/guardrails.js';
import { sanitizeUserText } from '../utils/sanitize.js';

function lessonMetadata(lesson) {
  return {
    slug: lesson.slug,
    title: lesson.title,
    category: lesson.category,
    needsReview: lesson.needsReview,
    sources: lesson.sources || [],
  };
}

export const askAssistant = asyncHandler(async (req, res) => {
  assertAiConfigured();

  const language = req.body.language || req.user.language || 'ar';
  const maxQuestionChars = Math.max(200, Math.min(4000, env.AI_MAX_INPUT_CHARS));
  const question = sanitizeUserText(req.body.question, maxQuestionChars);

  if (question.length < 3) {
    throw ApiError.badRequest('La question est trop courte après nettoyage.');
  }

  const guard = detectGuardrail(question);
  if (guard) {
    return res.json({
      success: true,
      data: {
        answer: REFUSALS[guard][language],
        language,
        lessons: [],
        reason: guard,
        warnings: [],
      },
    });
  }

  const lessons = await findRelevantLessons(question, { limit: 4 });

  if (lessons.length === 0) {
    return res.json({
      success: true,
      data: {
        answer: REFUSALS['no-context'][language],
        language,
        lessons: [],
        reason: 'no-context',
        warnings: [],
      },
    });
  }

  const result = await askCivicAssistant({ question, language, lessons });

  res.json({
    success: true,
    data: {
      answer: result.answer,
      language,
      lessons: result.lessons.map(lessonMetadata),
      reason: 'grounded',
      warnings: result.warnings,
    },
  });
});
