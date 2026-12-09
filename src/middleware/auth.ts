import { Env } from '../types';
import { verifyToken } from '../lib/jwt';

export async function authenticate(request: Request, env: Env) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Missing or invalid token');
  }

  const token = authHeader.split(' ')[1];
  const payload = await verifyToken(token, env.JWT_SECRET);
  
  if (!payload) {
    throw new Error('Invalid or expired token');
  }

  return payload; // { id, email }
}
