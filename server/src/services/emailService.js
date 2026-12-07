import { env, isProduction } from '../config/env.js';

export function isEmailConfigured() {
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}

export async function sendPasswordResetEmail({ to, resetUrl }) {
  if (!isEmailConfigured()) {
    return { delivered: false, reason: 'not-configured' };
  }

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#16243f">
      <h2 style="color:#082a58">WAAI — Réinitialisation du mot de passe</h2>
      <p>Une demande de réinitialisation a été effectuée pour ce compte.</p>
      <p>
        <a href="${resetUrl}" style="display:inline-block;background:#cd114e;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">
          Choisir un nouveau mot de passe
        </a>
      </p>
      <p>Ce lien expire dans ${env.PASSWORD_RESET_TTL_MINUTES} minutes et ne peut être utilisé qu’une seule fois.</p>
      <p>Si vous n’êtes pas à l’origine de cette demande, ignorez cet email.</p>
    </div>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [to],
        subject: 'WAAI — Réinitialisation du mot de passe',
        html,
      }),
    });

    if (!response.ok) {
      if (!isProduction) {
        console.error(
          `[WAAI] Envoi email échoué (${response.status}). Vérifiez RESEND_API_KEY.`,
        );
      }
      return { delivered: false, reason: 'provider-error' };
    }

    return { delivered: true };
  } catch {
    if (!isProduction) {
      console.error('[WAAI] Envoi email impossible. Vérifiez la configuration.');
    }
    return { delivered: false, reason: 'network-error' };
  }
}
