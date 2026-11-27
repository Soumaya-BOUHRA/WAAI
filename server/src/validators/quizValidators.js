import { z } from 'zod';
import { QUIZ_LEVELS, QUIZ_TOPICS } from '../models/Quiz.js';

export const quizQuerySchema = z.object({
  topic: z.enum(QUIZ_TOPICS).optional(),
  level: z.enum(QUIZ_LEVELS).optional(),
  language: z.enum(['ar', 'fr']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const quizAttemptSchema = z
  .object({
    answers: z
      .array(z.number().int().min(0).nullable())
      .min(1, 'Fournis au moins une réponse.')
      .max(50, 'Trop de réponses fournies.'),
  })
  .strict('Champ non autorisé dans la requête.');
