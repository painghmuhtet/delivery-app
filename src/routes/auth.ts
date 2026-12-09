import { Env } from '../types';
import { createDriver, getDriverByEmail, verifyDriverEmail } from '../lib/db';
import { generateToken, hashPassword, verifyPassword } from '../lib/jwt';
import { sendVerificationEmail } from '../lib/email';

const json = (data: unknown, status = 200) => Response.json(data, { status });
const safeDriver = (driver: any) => {
  const { password_hash, verification_token, reset_token, reset_expires_at, ...safe } = driver;
  return safe;
};

export async function handleAuthRoutes(request: Request, env: Env, path: string): Promise<Response | null> {
  if (request.method !== 'POST') return null;

  if (path === '/api/auth/register') {
    const body = await request.json() as Record<string, unknown>;
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const firstName = String(body.first_name || '').trim();
    const lastName = String(body.last_name || '').trim();
    const mobile = String(body.mobile || '').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'A valid email address is required' }, 400);
    if (password.length < 8) return json({ error: 'Password must be at least 8 characters' }, 400);
    if (!firstName || !lastName || !mobile) return json({ error: 'First name, last name and mobile are required' }, 400);
    if (await getDriverByEmail(env, email)) return json({ error: 'An account with this email already exists' }, 409);

    const id = crypto.randomUUID();
    const verificationToken = crypto.randomUUID() + crypto.randomUUID();
    await createDriver(env, {
      id, email, password_hash: await hashPassword(password), first_name: firstName,
      last_name: lastName, mobile, vehicle_type: String(body.vehicle_type || 'bike'),
      verification_token: verificationToken
    });
    await sendVerificationEmail(env, email, verificationToken);
    return json({ message: 'Account created. Check your email to verify your address.', driver_id: id }, 201);
  }

  if (path === '/api/auth/login') {
    const body = await request.json() as Record<string, unknown>;
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const driver = await getDriverByEmail(env, email);
    if (!driver || !(await verifyPassword(password, driver.password_hash))) return json({ error: 'Invalid email or password' }, 401);
    if (driver.status !== 'ACTIVE') return json({ error: 'This driver account is inactive' }, 403);
    if (!driver.email_verified) return json({ error: 'Please verify your email before signing in' }, 403);
    const token = await generateToken({ id: driver.id, email: driver.email }, env.JWT_SECRET);
    return json({ token, driver: safeDriver(driver) });
  }

  if (path === '/api/auth/verify') {
    const body = await request.json() as Record<string, unknown>;
    const token = String(body.token || '');
    if (!token) return json({ error: 'Verification token is required' }, 400);
    const result = await verifyDriverEmail(env, token);
    if (!result.meta?.changes) return json({ error: 'Invalid or expired verification token' }, 400);
    return json({ message: 'Email verified. You can now sign in.' });
  }
  return null;
}
