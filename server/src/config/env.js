import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z
    .string()
    .min(1, 'MONGODB_URI est requis (URI MongoDB Atlas).'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET doit contenir au moins 32 caractères.'),
  JWT_EXPIRES_IN: z.string().min(1).default('7d'),
  CLIENT_URL: z
    .string()
    .trim()
    .min(1, 'CLIENT_URL est requis.')
    .default('http://localhost:5173'),
  AI_BASE_URL: z.string().default(''),
  AI_API_KEY: z.string().default(''),
  AI_MODEL: z.string().default(''),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().default(60000),
  AI_MAX_INPUT_CHARS: z.coerce.number().int().positive().default(8000),
  AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(2500),
  GOOGLE_CLIENT_ID: z.string().trim().default(''),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().positive().default(60),
  RESEND_API_KEY: z.string().trim().default(''),
  EMAIL_FROM: z.string().trim().default('WAAI <no-reply@waai.ma>'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `- ${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('\n');
  console.error(`\nConfiguration invalide (server/.env).\n${details}\n`);
  throw new Error('Configuration env invalide.');
}

function parseClientUrls(value) {
  const urls = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (urls.length === 0) {
    throw new Error('CLIENT_URL doit contenir au moins une origine.');
  }

  const origins = urls.map((url) => {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        throw new Error('protocole non autorisé');
      }
      return parsedUrl.origin;
    } catch {
      throw new Error(`CLIENT_URL contient une origine invalide : ${url}`);
    }
  });

  return Object.freeze([...new Set(origins)]);
}

const clientUrls = parseClientUrls(parsed.data.CLIENT_URL);

export const env = Object.freeze({
  ...parsed.data,
  CLIENT_URL: clientUrls[0],
  CLIENT_URLS: clientUrls,
});
export const isProduction = env.NODE_ENV === 'production';
