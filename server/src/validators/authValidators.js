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
    name: nameField,
    displayName: displayNameField.optional(),
    email: emailField,
    password: passwordField,
    language: z.enum(['ar', 'fr']).optional(),
  })
  .strict('Champ non autorisé dans la requête.');

export const loginSchema = z
  .object({
    email: emailField,
    password: z
      .string({ required_error: 'Le mot de passe est requis.' })
      .min(1, 'Le mot de passe est requis.')
      .max(128, 'Le mot de passe est trop long.'),
  })
  .strict('Champ non autorisé dans la requête.');
