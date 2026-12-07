import { z } from 'zod';
import {
  FINDING_KINDS,
  INSTITUTION_KINDS,
  INSTITUTION_STATUSES,
  SOURCE_TYPES,
} from '../models/Institution.js';
import { VERIFICATION_STATES } from '../utils/verification.js';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Le slug doit contenir au moins 2 caractères.')
  .max(120, 'Le slug ne peut pas dépasser 120 caractères.')
  .regex(
    slugPattern,
    'Le slug doit contenir uniquement des lettres minuscules, des chiffres et des tirets.',
  );

const shortSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Le thème doit contenir au moins 2 caractères.')
  .max(80, 'Le thème ne peut pas dépasser 80 caractères.')
  .regex(
    slugPattern,
    'Le thème doit contenir uniquement des lettres minuscules, des chiffres et des tirets.',
  );

const makeLocalized = (label, max, { requireFr = true } = {}) =>
  z.object({
    fr: requireFr
      ? z
          .string({ required_error: `${label} (fr) est requis.` })
          .trim()
          .min(1, `${label} (fr) est requis.`)
          .max(max, `${label} (fr) est trop long.`)
      : z.string().trim().max(max, `${label} (fr) est trop long.`).optional(),
    ar: z.string().trim().max(max, `${label} (ar) est trop long.`).optional().default(''),
  });

const localized = (label, max) => makeLocalized(label, max);
const optionalLocalized = (label, max) =>
  makeLocalized(label, max, { requireFr: false });

const sourceSchema = z
  .object({
    title: z.string().trim().min(1, 'Le titre de la source est requis.').max(200),
    publisher: z.string().trim().max(200).optional().default(''),
    url: z
      .string()
      .trim()
      .max(2048)
      .optional()
      .default('')
      .refine(
        (value) => !value || /^https?:\/\//i.test(value),
        'La source doit utiliser une URL http(s).',
      ),
    date: z.string().trim().max(60).optional().default(''),
    type: z.enum(SOURCE_TYPES).optional().default('other'),
    accessedAt: z
      .union([z.string().trim().max(40), z.null()])
      .optional()
      .default(null),
  })
  .strict();

const sourcesSchema = z
  .array(sourceSchema)
  .max(50, 'Trop de sources.')
  .optional()
  .default([]);

const topicSchema = z
  .object({
    slug: shortSlugSchema,
    label: localized('Le libellé du thème', 120),
    body: localized('Le contenu du thème', 8000),
    sources: sourcesSchema,
  })
  .strict();

const findingSchema = z
  .object({
    statement: localized('L’observation', 1000),
    kind: z.enum(FINDING_KINDS).optional().default('report'),
    source: sourceSchema,
  })
  .strict();

const viewpointSchema = z
  .object({
    holder: localized('L’auteur du point de vue', 200),
    position: localized('Le point de vue', 2000),
    source: sourceSchema,
  })
  .strict();

const keyTermSchema = z
  .object({
    term: localized('Le terme', 120),
    meaning: localized('La définition', 1000),
  })
  .strict();

const realitySchema = z
  .object({
    findings: z.array(findingSchema).max(30).optional().default([]),
    viewpoints: z.array(viewpointSchema).max(30).optional().default([]),
    note: optionalLocalized('La note', 1000).optional(),
  })
  .strict()
  .optional()
  .default({ findings: [], viewpoints: [] });

const slugListSchema = z
  .array(slugSchema)
  .max(30, 'Trop de liens.')
  .optional()
  .default([]);

export const createInstitutionSchema = z
  .object({
    slug: slugSchema,
    kind: z.enum(INSTITUTION_KINDS).optional().default('institution'),
    parent: slugSchema.nullable().optional().default(null),
    order: z.coerce.number().int().min(0).max(9999).optional().default(0),
    icon: z.string().trim().max(60).optional().default('landmark'),
    name: localized('Le nom', 200),
    tagline: localized('La phrase d’introduction', 400),
    definition: localized('La définition', 8000),
    role: localized('Le rôle et les missions', 12000),
    stakes: localized('Les enjeux', 8000),
    limits: localized('Les limites', 8000),
    topics: z.array(topicSchema).max(20).optional().default([]),
    reality: realitySchema,
    keyTerms: z.array(keyTermSchema).max(40).optional().default([]),
    sources: sourcesSchema,
    related: slugListSchema,
    lessons: slugListSchema,
    needsReview: z.boolean().optional().default(true),
    lastReviewedAt: z
      .union([z.string().trim().max(40), z.null()])
      .optional()
      .default(null),
    status: z.enum(INSTITUTION_STATUSES).optional().default('draft'),
  })
  .strict('Champ non autorisé dans la requête.');

export const updateInstitutionSchema = z
  .object({
    slug: slugSchema.optional(),
    kind: z.enum(INSTITUTION_KINDS).optional(),
    parent: slugSchema.nullable().optional(),
    order: z.coerce.number().int().min(0).max(9999).optional(),
    icon: z.string().trim().max(60).optional(),
    name: localized('Le nom', 200).partial().optional(),
    tagline: localized('La phrase d’introduction', 400).partial().optional(),
    definition: localized('La définition', 8000).partial().optional(),
    role: localized('Le rôle et les missions', 12000).partial().optional(),
    stakes: localized('Les enjeux', 8000).partial().optional(),
    limits: localized('Les limites', 8000).partial().optional(),
    topics: z.array(topicSchema).max(20).optional(),
    reality: realitySchema.optional(),
    keyTerms: z.array(keyTermSchema).max(40).optional(),
    sources: sourcesSchema,
    related: slugListSchema,
    lessons: slugListSchema,
    needsReview: z.boolean().optional(),
    lastReviewedAt: z
      .union([z.string().trim().max(40), z.null()])
      .optional(),
    status: z.enum(INSTITUTION_STATUSES).optional(),
  })
  .strict('Champ non autorisé dans la requête.')
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Aucun champ à mettre à jour.',
  });

export const institutionVerificationSchema = z
  .object({
    state: z.enum(VERIFICATION_STATES),
    lastReviewedAt: z
      .union([z.string().trim().max(40), z.null()])
      .optional(),
  })
  .strict('Champ non autorisé dans la requête.');

export const institutionQuerySchema = z.object({
  status: z.enum([...INSTITUTION_STATUSES, 'all']).optional().default('published'),
  kind: z.enum(INSTITUTION_KINDS).optional(),
  parent: slugSchema.optional(),
});

export const institutionSlugParamsSchema = z.object({
  slug: slugSchema,
});

export const feedbackSchema = z
  .object({
    targetType: z.enum(['institution', 'lesson', 'other'], {
      message: 'Type de cible invalide.',
    }),
    targetSlug: z.string().trim().max(120).optional().default(''),
    message: z
      .string({ required_error: 'Le message est requis.' })
      .trim()
      .min(10, 'Le message doit contenir au moins 10 caractères.')
      .max(1000, 'Le message ne peut pas dépasser 1000 caractères.'),
    email: z
      .union([z.string().trim().toLowerCase().email('Email invalide.').max(254), z.literal('')])
      .optional()
      .default(''),
  })
  .strict('Champ non autorisé dans la requête.');
