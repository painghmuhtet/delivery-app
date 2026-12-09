import { Env } from './types';
import { handleAuthRoutes } from './routes/auth';
import { handleDeliveryRoutes } from './routes/deliveries';
import { handleAdminRoutes } from './routes/admin';

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const origin = request.headers.get('Origin');
    const allowedOrigins = new Set([
      env.APP_URL,
      env.ADMIN_URL,
      'http://localhost:3000',
      'http://127.0.0.1:3000'
    ].filter(Boolean).map(value => value.replace(/\/$/, '')));
    const corsHeaders: Record<string, string> = {
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Vary': 'Origin'
    };
    if (origin && allowedOrigins.has(origin.replace(/\/$/, ''))) corsHeaders['Access-Control-Allow-Origin'] = origin;
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });

    try {
      const path = new URL(request.url).pathname;
      if (path === '/health' || path === '/api/health') {
        await env.DB.prepare('SELECT 1 AS ok').first();
        const response = Response.json({ status: 'ok', service: 'delivery-api' });
        for (const [key, value] of Object.entries(corsHeaders)) response.headers.set(key, value);
        return response;
      }

      let response: Response | null = null;
      if (path.startsWith('/api/auth')) response = await handleAuthRoutes(request, env, path);
      else if (path.startsWith('/api/deliveries')) response = await handleDeliveryRoutes(request, env, path);
      else if (path.startsWith('/api/admin')) response = await handleAdminRoutes(request, env, path);
      if (!response) response = Response.json({ error: 'Route not found' }, { status: 404 });
      for (const [key, value] of Object.entries(corsHeaders)) response.headers.set(key, value);
      return response;
    } catch {
      return Response.json({ error: 'Internal server error' }, { status: 500, headers: corsHeaders });
    }
  }
};
