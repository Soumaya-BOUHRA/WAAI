import { z } from 'zod';

export const assistantAskSchema = z
  .object({
    question: z
      .string({ required_error: 'La question est requise.' })
      .trim()
      .min(3, 'La question doit contenir au moins 3 caractères.')
      .max(4000, 'La question ne peut pas dépasser 4000 caractères.'),
    language: z.enum(['ar', 'fr']).optional(),
  })
  .strict('Champ non autorisé dans la requête.');
