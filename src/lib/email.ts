import { Env } from '../types';

export async function sendVerificationEmail(env: Env, toEmail: string, token: string) {
  const verifyLink = `${env.APP_URL}/verify?token=${token}`;
  
  if (env.RESEND_API_KEY === 're_dummy_key') {
    console.log(`Mock Email: Verify link is ${verifyLink}`);
    return; // Resend Key မရှိသေးရင် Console မှာ ပဲ ပြပေးမယ်
  }

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Delivery App <noreply@mmapp.store>',
      to: [toEmail],
      subject: 'Verify your Driver Account',
      html: `<p>Welcome! Please click <a href="${verifyLink}">here</a> to verify your email.</p>`
    })
  });
}
