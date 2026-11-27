import { z } from 'zod';

export const factCheckAskSchema = z
  .object({
    content: z
      .string({ required_error: 'Le texte à analyser est requis.' })
      .trim()
      .min(10, 'Le texte doit contenir au moins 10 caractères.')
      .max(6000, 'Le texte ne peut pas dépasser 6000 caractères.'),
    language: z.enum(['ar', 'fr']).optional(),
  })
  .strict('Champ non autorisé dans la requête.');

export const factCheckQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
