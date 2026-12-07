import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const VALID_ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

let client = null;

function getClient() {
  if (!client) {
    client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
  }
  return client;
}

export function isGoogleConfigured() {
  return Boolean(env.GOOGLE_CLIENT_ID);
}

export async function verifyGoogleCredential(credential) {
  if (!isGoogleConfigured()) {
    throw ApiError.badRequest(
      'La connexion Google n’est pas configurée sur ce serveur.',
    );
  }

  if (typeof credential !== 'string' || credential.length < 20) {
    throw ApiError.badRequest('Jeton Google invalide.');
  }

  let payload;

  try {
    const ticket = await getClient().verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('La vérification Google a échoué.');
  }

  if (!payload) {
    throw ApiError.unauthorized('La vérification Google a échoué.');
  }

  if (!VALID_ISSUERS.includes(payload.iss)) {
    throw ApiError.unauthorized('Émetteur Google invalide.');
  }

  if (payload.aud !== env.GOOGLE_CLIENT_ID) {
    throw ApiError.unauthorized('Audience Google invalide.');
  }

  if (!payload.exp || payload.exp * 1000 <= Date.now()) {
    throw ApiError.unauthorized('Le jeton Google a expiré.');
  }

  if (!payload.sub || !payload.email) {
    throw ApiError.unauthorized('Le jeton Google est incomplet.');
  }

  if (payload.email_verified !== true) {
    throw ApiError.unauthorized('L’adresse email Google n’est pas vérifiée.');
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || '',
    firstName: payload.given_name || '',
    lastName: payload.family_name || '',
    picture: payload.picture || '',
  };
}
