import { Env } from '../types';

export async function sendVerificationEmail(env: Env, toEmail: string, token: string): Promise<void> {
  const verifyLink = `${env.APP_URL.replace(/\/$/, '')}/verify?token=${encodeURIComponent(token)}`;
  const apiKey = env.RESEND_API_KEY;

  if (!apiKey || apiKey === 're_dummy_key' || apiKey.startsWith('replace-')) {
    if (env.ENVIRONMENT === 'production') {
      throw new Error('Email verification is not configured');
    }
    console.log(`Local verification link for ${toEmail}: ${verifyLink}`);
    return;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'F.J. Delivery <noreply@mmapp.store>',
      to: [toEmail],
      subject: 'Verify your F.J. Delivery driver account',
      html: `<p>Welcome to F.J. Delivery.</p><p><a href="${verifyLink}">Verify your email address</a></p>`
    })
  });

  if (!response.ok) {
    // Do not return provider response bodies, which may contain operational details.
    throw new Error('Unable to send verification email');
  }
}
