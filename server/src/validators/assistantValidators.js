import { z } from 'zod';

export const assistantAskSchema = z
  .object({
    question: z
      .string({ required_error: 'La question est requise.' })
      .trim()
      .min(3, 'La question doit contenir au moins 3 caractères.')
      .max(4000, 'La question ne peut pas dépasser 4000 caractères.'),
    language: z.enum(['ar', 'fr']).optional(),
    contextSlug: z
      .string()
      .trim()
      .toLowerCase()
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug de contexte invalide.',
      )
      .optional(),
  })
  .strict('Champ non autorisé dans la requête.');
