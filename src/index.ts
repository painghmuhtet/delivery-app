import { Env } from './types';
import { handleAuthRoutes } from './routes/auth';
import { handleDeliveryRoutes } from './routes/deliveries'; // အသစ်ထည့်

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

    try {
      const url = new URL(request.url);
      const path = url.pathname;
      let response: Response | null = null;

      // Routes ချိတ်ဆက်ခြင်း
      if (path.startsWith('/api/auth')) {
        response = await handleAuthRoutes(request, env, path);
      } else if (path.startsWith('/api/deliveries')) {
        response = await handleDeliveryRoutes(request, env, path);
      }

      if (!response) response = Response.json({ error: 'Route not found' }, { status: 404 });

      Object.entries(corsHeaders).forEach(([key, value]) => response!.headers.set(key, value));
      return response;

    } catch (err: any) {
      return Response.json({ error: 'Server Error', details: err.message }, { status: 500, headers: corsHeaders });
    }
  }
};
