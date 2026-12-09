import { Env } from '../types';
import { authenticate } from '../middleware/auth';
import { getDeliveriesByDriver, getDeliveryForDriver, updateDeliveryStatus, addDeliveryEvent } from '../lib/db';

const json = (data: unknown, status = 200) => Response.json(data, { status });

export async function handleDeliveryRoutes(request: Request, env: Env, path: string): Promise<Response | null> {
  let user;
  try {
    user = await authenticate(request, env);
  } catch {
    return json({ error: 'Unauthorized' }, 401);
  }

  try {
    if (path === '/api/deliveries' && request.method === 'GET') {
      return json({ deliveries: await getDeliveriesByDriver(env, user.id) });
    }

    const detail = path.match(/^\/api\/deliveries\/([^/]+)$/);
    if (detail && request.method === 'GET') {
      const delivery = await getDeliveryForDriver(env, detail[1], user.id);
      return delivery ? json({ delivery }) : json({ error: 'Delivery not found' }, 404);
    }

    const route = path.match(/^\/api\/deliveries\/([^/]+)\/status$/);
    if (route && request.method === 'PATCH') {
      let body: Record<string, unknown>;
      try {
        body = await request.json() as Record<string, unknown>;
      } catch {
        return json({ error: 'Invalid JSON body' }, 400);
      }
      const status = String(body.status || '');
      const id = route[1];
      if (!['ACCEPTED', 'PICKED_UP', 'DELIVERED'].includes(status)) {
        return json({ error: 'Invalid status' }, 400);
      }

      const current = await getDeliveryForDriver(env, id, user.id) as { status?: string } | null;
      if (!current) return json({ error: 'Delivery not found or not assigned to this driver' }, 404);

      const expected = status === 'ACCEPTED' ? 'REQUESTED' : status === 'PICKED_UP' ? 'ACCEPTED' : 'PICKED_UP';
      if (current.status !== expected) return json({ error: 'Invalid status transition' }, 409);

      const result = await updateDeliveryStatus(env, id, status, user.id);
      if (!result.meta?.changes) return json({ error: 'Delivery changed concurrently' }, 409);
      await addDeliveryEvent(env, id, status, typeof body.note === 'string' ? body.note.slice(0, 500) : undefined);
      return json({ message: 'Delivery status updated', status });
    }

    return null;
  } catch {
    return json({ error: 'Unable to process delivery request' }, 500);
  }
}
