import { Env } from '../types';
import { generateToken, verifyToken, verifyPassword } from '../lib/jwt';

const json = (data: unknown, status = 200) => Response.json(data, { status });

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = await request.json();
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

async function authenticateAdmin(request: Request, env: Env) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;

  const payload = await verifyToken(token, env.JWT_SECRET);
  if (!payload || payload.role !== 'admin' || typeof payload.id !== 'string' || typeof payload.email !== 'string') return null;

  return env.DB.prepare('SELECT id, email FROM admins WHERE id = ? AND email = ?')
    .bind(payload.id, payload.email)
    .first<{ id: string; email: string }>();
}

export async function handleAdminRoutes(request: Request, env: Env, path: string): Promise<Response | null> {
  if (path === '/api/admin/login' && request.method === 'POST') {
    const body = await readBody(request);
    if (!body) return json({ error: 'A valid JSON body is required' }, 400);

    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!email || email.length > 254 || !password || password.length > 128) {
      return json({ error: 'Invalid email or password' }, 400);
    }

    const admin = await env.DB.prepare('SELECT id, email, password_hash FROM admins WHERE email = ?')
      .bind(email)
      .first<{ id: string; email: string; password_hash: string }>();

    if (!admin || !(await verifyPassword(password, admin.password_hash))) {
      return json({ error: 'Invalid email or password' }, 401);
    }

    const token = await generateToken({ id: admin.id, email: admin.email, role: 'admin' }, env.JWT_SECRET);
    return json({ token, admin: { id: admin.id, email: admin.email } });
  }

  if (!path.startsWith('/api/admin/')) return null;

  let admin;
  try {
    admin = await authenticateAdmin(request, env);
  } catch {
    return json({ error: 'Unable to authenticate admin' }, 500);
  }
  if (!admin) return json({ error: 'Unauthorized' }, 401);

  if (path === '/api/admin/me' && request.method === 'GET') {
    return json({ admin });
  }

  if (path === '/api/admin/dashboard' && request.method === 'GET') {
    const [drivers, deliveries, active, pending, delivered] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS total FROM drivers').first<{ total: number }>(),
      env.DB.prepare('SELECT COUNT(*) AS total FROM deliveries').first<{ total: number }>(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM deliveries WHERE status IN ('REQUESTED','ACCEPTED','PICKED_UP')").first<{ total: number }>(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM deliveries WHERE status = 'REQUESTED'").first<{ total: number }>(),
      env.DB.prepare("SELECT COUNT(*) AS total FROM deliveries WHERE status = 'DELIVERED'").first<{ total: number }>()
    ]);
    return json({
      admin,
      stats: {
        drivers: drivers?.total ?? 0,
        deliveries: deliveries?.total ?? 0,
        activeDeliveries: active?.total ?? 0,
        pendingDeliveries: pending?.total ?? 0,
        delivered: delivered?.total ?? 0
      }
    });
  }

  if (path === '/api/admin/drivers' && request.method === 'GET') {
    const result = await env.DB.prepare(
      'SELECT id, email, first_name, last_name, mobile, vehicle_type, is_online, status, email_verified, is_demo, outstanding_cod, created_at FROM drivers ORDER BY created_at DESC LIMIT 200'
    ).all();
    return json({ drivers: result.results });
  }

  if (path === '/api/admin/deliveries' && request.method === 'GET') {
    const result = await env.DB.prepare(
      'SELECT id, reference_number, owner_name, recipient_name, recipient_phone, pickup_addr, drop_addr, parcel_type, payment_method, cod_amount, cod_collected, cod_remitted, status, driver_id, requested_at, accepted_at, picked_at, delivered_at, is_demo FROM deliveries ORDER BY requested_at DESC LIMIT 200'
    ).all();
    return json({ deliveries: result.results });
  }

  return json({ error: 'Admin route not found' }, 404);
}
