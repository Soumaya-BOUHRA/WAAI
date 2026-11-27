import { z } from 'zod';
import {
  LESSON_CATEGORIES,
  LESSON_LEVELS,
  LESSON_STATUSES,
} from '../models/Lesson.js';

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Le slug doit contenir au moins 2 caractères.')
  .max(120, 'Le slug ne peut pas dépasser 120 caractères.')
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Le slug doit contenir uniquement des lettres minuscules, des chiffres et des tirets.',
  );

const localizedSchema = (label, max) =>
  z.object({
    ar: z
      .string({ required_error: `${label} (ar) est requis.` })
      .trim()
      .min(1, `${label} (ar) est requis.`)
      .max(max, `${label} (ar) est trop long.`),
    fr: z
      .string({ required_error: `${label} (fr) est requis.` })
      .trim()
      .min(1, `${label} (fr) est requis.`)
      .max(max, `${label} (fr) est trop long.`),
  });

const titleSchema = localizedSchema('Le titre', 200);
const summarySchema = localizedSchema('Le résumé', 1000);
const bodySchema = localizedSchema('Le contenu', 20000);

const sourceSchema = z
  .object({
    title: z.string().trim().min(1, 'Le titre de la source est requis.').max(200),
    publisher: z.string().trim().max(200).optional().default(''),
    url: z
      .string()
      .trim()
      .max(2048)
      .url('URL de source invalide.')
      .refine((value) => /^https?:\/\//i.test(value), 'La source doit être une URL http(s).'),
  })
  .strict();

const sourcesSchema = z
  .array(sourceSchema)
  .max(20, 'Une leçon ne peut pas avoir plus de 20 sources.')
  .optional();

const categorySchema = z.enum(LESSON_CATEGORIES, {
  message: `Catégorie invalide. Valeurs acceptées : ${LESSON_CATEGORIES.join(', ')}.`,
});
const levelSchema = z.enum(LESSON_LEVELS, {
  message: `Niveau invalide. Valeurs acceptées : ${LESSON_LEVELS.join(', ')}.`,
});
const statusSchema = z.enum(LESSON_STATUSES, {
  message: `Statut invalide. Valeurs acceptées : ${LESSON_STATUSES.join(', ')}.`,
});

export const createLessonSchema = z
  .object({
    slug: slugSchema.optional(),
    category: categorySchema,
    level: levelSchema.optional(),
    title: titleSchema,
    summary: summarySchema,
    body: bodySchema,
    sources: sourcesSchema,
    needsReview: z.boolean().optional(),
    status: statusSchema.optional(),
  })
  .strict('Champ non autorisé dans la requête.');

export const updateLessonSchema = z
  .object({
    slug: slugSchema.optional(),
    category: categorySchema.optional(),
    level: levelSchema.optional(),
    title: titleSchema.partial().optional(),
    summary: summarySchema.partial().optional(),
    body: bodySchema.partial().optional(),
    sources: sourcesSchema,
    needsReview: z.boolean().optional(),
    status: statusSchema.optional(),
  })
  .strict('Champ non autorisé dans la requête.')
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Aucun champ à mettre à jour.',
  });

export const lessonQuerySchema = z.object({
  category: categorySchema.optional(),
  level: levelSchema.optional(),
  status: z.enum([...LESSON_STATUSES, 'all']).optional().default('published'),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const lessonSlugParamsSchema = z.object({
  slug: slugSchema,
});
