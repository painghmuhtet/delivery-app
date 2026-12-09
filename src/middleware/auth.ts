import { Env } from '../types';
import { verifyToken } from '../lib/jwt';
import { getDriverById } from '../lib/db';

export interface AuthenticatedDriver {
  id: string;
  email: string;
}

export async function authenticate(request: Request, env: Env): Promise<AuthenticatedDriver> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Unauthorized');
  }

  const token = authHeader.slice(7).trim();
  if (!token) throw new Error('Unauthorized');
  const payload = await verifyToken(token, env.JWT_SECRET);
  if (!payload || typeof payload.id !== 'string' || typeof payload.email !== 'string') {
    throw new Error('Unauthorized');
  }

  const driver = await getDriverById(env, payload.id);
  if (!driver || driver.status !== 'ACTIVE') throw new Error('Unauthorized');
  return { id: driver.id, email: driver.email };
}
