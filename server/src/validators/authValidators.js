import { z } from 'zod';
import { sanitizePlainText } from '../utils/sanitize.js';

const namePattern = /^[\p{L}\p{M}\s'’.-]+$/u;

const nameField = z
  .string({ required_error: 'Le nom est requis.' })
  .trim()
  .min(2, 'Le nom doit contenir au moins 2 caractères.')
  .max(80, 'Le nom ne peut pas dépasser 80 caractères.')
  .regex(namePattern, 'Le nom contient des caractères non autorisés.')
  .transform(sanitizePlainText);

const shortNameField = z
  .string()
  .trim()
  .min(2, 'Le prénom et le nom doivent contenir au moins 2 caractères.')
  .max(60, 'Le prénom et le nom ne peuvent pas dépasser 60 caractères.')
  .regex(namePattern, 'Le prénom ou le nom contient des caractères non autorisés.')
  .transform(sanitizePlainText);

const displayNameField = z
  .string()
  .trim()
  .min(2, 'Le pseudonyme doit contenir au moins 2 caractères.')
  .max(40, 'Le pseudonyme ne peut pas dépasser 40 caractères.')
  .regex(namePattern, 'Le pseudonyme contient des caractères non autorisés.')
  .transform(sanitizePlainText);

const emailField = z
  .string({ required_error: "L'email est requis." })
  .trim()
  .toLowerCase()
  .max(254, "L'email est trop long.")
  .email("Format d'email invalide.");

const passwordField = z
  .string({ required_error: 'Le mot de passe est requis.' })
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
  .max(128, 'Le mot de passe ne peut pas dépasser 128 caractères.')
  .regex(/[A-Za-z\p{L}]/u, 'Le mot de passe doit contenir au moins une lettre.')
  .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre.');

export const registerSchema = z
  .object({
    name: nameField.optional(),
    firstName: shortNameField.optional(),
    lastName: shortNameField.optional(),
    displayName: displayNameField.optional(),
    email: emailField,
    password: passwordField,
    language: z.enum(['ar', 'fr']).optional(),
    acceptTerms: z.boolean().optional(),
  })
  .strict('Champ non autorisé dans la requête.')
  .superRefine((value, ctx) => {
    const hasFullName = Boolean(value.name);
    const hasSplitName = Boolean(value.firstName && value.lastName);

    if (!hasFullName && !hasSplitName) {
      ctx.addIssue({
        code: 'custom',
        path: ['firstName'],
        message: 'Le prénom et le nom sont requis.',
      });
    }

    if (value.acceptTerms === false) {
      ctx.addIssue({
        code: 'custom',
        path: ['acceptTerms'],
        message: 'Vous devez accepter les conditions d’utilisation.',
      });
    }
  });

export const loginSchema = z
  .object({
    email: emailField,
    password: z
      .string({ required_error: 'Le mot de passe est requis.' })
      .min(1, 'Le mot de passe est requis.')
      .max(128, 'Le mot de passe est trop long.'),
  })
  .strict('Champ non autorisé dans la requête.');

export const googleAuthSchema = z
  .object({
    credential: z
      .string({ required_error: 'Le jeton Google est requis.' })
      .min(20, 'Le jeton Google est invalide.')
      .max(5000, 'Le jeton Google est trop long.'),
    language: z.enum(['ar', 'fr']).optional(),
  })
  .strict('Champ non autorisé dans la requête.');

export const updateProfileSchema = z
  .object({
    firstName: shortNameField.optional(),
    lastName: shortNameField.optional(),
    displayName: displayNameField.optional(),
    bio: z
      .string()
      .trim()
      .max(280, 'La biographie ne peut pas dépasser 280 caractères.')
      .transform(sanitizePlainText)
      .optional(),
    language: z.enum(['ar', 'fr']).optional(),
    avatarUrl: z
      .string()
      .trim()
      .max(2048, 'L’URL de l’avatar est trop longue.')
      .url('URL d’avatar invalide.')
      .or(z.literal(''))
      .optional(),
  })
  .strict('Champ non autorisé dans la requête.')
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Aucun champ à mettre à jour.',
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .max(128, 'Le mot de passe actuel est trop long.')
      .optional(),
    newPassword: passwordField,
  })
  .strict('Champ non autorisé dans la requête.');

export const forgotPasswordSchema = z
  .object({
    email: emailField,
  })
  .strict('Champ non autorisé dans la requête.');

export const resetPasswordSchema = z
  .object({
    token: z
      .string({ required_error: 'Le jeton de réinitialisation est requis.' })
      .trim()
      .min(20, 'Le jeton de réinitialisation est invalide.')
      .max(200, 'Le jeton de réinitialisation est invalide.'),
    password: passwordField,
  })
  .strict('Champ non autorisé dans la requête.');
