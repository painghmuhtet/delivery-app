import { Env } from '../types';
import { authenticate } from '../middleware/auth';
import { getDeliveriesByDriver, getDeliveryById, updateDeliveryStatus, addDeliveryEvent } from '../lib/db';

export async function handleDeliveryRoutes(request: Request, env: Env, path: string): Promise<Response | null> {
  const method = request.method;

  try {
    // 1. Driver ရဲ့ Delivery List (GET /api/deliveries)
    if (path === '/api/deliveries' && method === 'GET') {
      const user = await authenticate(request, env);
      const deliveries = await getDeliveriesByDriver(env, user.id);
      return Response.json({ deliveries });
    }

    // 2. Delivery တစ်ခုချင်း အသေးစိတ် (GET /api/deliveries/:id)
    if (path.startsWith('/api/deliveries/') && method === 'GET') {
      const id = path.split('/')[3];
      const delivery = await getDeliveryById(env, id);
      if (!delivery) return Response.json({ error: 'Not found' }, { status: 404 });
      return Response.json({ delivery });
    }

    // 3. Status ပြောင်းခြင်း (PATCH /api/deliveries/:id/status)
    if (path.startsWith('/api/deliveries/') && path.endsWith('/status') && method === 'PATCH') {
      const user = await authenticate(request, env);
      const deliveryId = path.split('/')[3];
      const body: any = await request.json();
      const newStatus = body.status; // ACCEPTED, PICKED_UP, DELIVERED

      if (!['ACCEPTED', 'PICKED_UP', 'DELIVERED'].includes(newStatus)) {
        return Response.json({ error: 'Invalid status' }, { status: 400 });
      }

      // Update လုပ်မယ်
      await updateDeliveryStatus(env, deliveryId, newStatus, user.id);
      // Event မှတ်မယ်
      await addDeliveryEvent(env, deliveryId, newStatus, body.note);

      return Response.json({ message: `Status updated to ${newStatus}` });
    }

    return null;

  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 401 });
  }
}
