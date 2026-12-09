# F.J. Delivery App API

Cloudflare Workers API for the F.J. delivery application in the United States.

## Stack
- Cloudflare Workers (TypeScript / Wrangler)
- Cloudflare D1 for drivers, deliveries, and delivery events
- Cloudflare R2 for proof-of-delivery assets
- Resend for driver email verification

## Production configuration

1. Create or select the D1 database and R2 bucket named in `wrangler.toml`.
2. Configure secrets with Wrangler; never put real values in `wrangler.toml` or commit them:
   - `npx wrangler secret put JWT_SECRET` (use a unique random value of at least 32 characters)
   - `npx wrangler secret put RESEND_API_KEY` (valid Resend API key)
3. Confirm `APP_URL`, `ADMIN_URL`, and `R2_PUBLIC_URL` point to the deployed app domains.
4. Apply migrations in order:
   - `npx wrangler d1 migrations apply delivery-app --remote`
5. Deploy with `npm run deploy`.

Do not deploy with placeholder secrets. Email verification requires a working Resend key and a verified sender domain. The production API refuses to simulate email delivery when the provider key is missing.

## Demo driver accounts

The demo accounts below are deliberately fictional and isolated from real driver records and deliveries by the `is_demo` database flag. Demo COD values are simulated only; no cash or real parcel is involved.

| Email | Password | Area |
|---|---|---|
| `demo.driver@fjdelivery.test` | `FJDemo2026!` | Portland, OR |
| `demo.driver2@fjdelivery.test` | `FJDemo2026!` | Beaverton, OR |

These credentials are public test credentials. Never reuse them for real accounts. Keep demo accounts limited to fictional demo deliveries.

## API endpoints

- `GET /health` (D1-backed health check)
- `POST /api/auth/register`
- `POST /api/auth/resend-verification`
- `POST /api/auth/login`
- `POST /api/auth/verify`
- `GET /api/deliveries` (Bearer token)
- `GET /api/deliveries/:id` (Bearer token)
- `PATCH /api/deliveries/:id/status` (Bearer token; REQUESTED → ACCEPTED → PICKED_UP → DELIVERED)

## Local development

```sh
npm install
cp .dev.vars.example .dev.vars
# Replace placeholders in .dev.vars with local-only values.
npm run dev
```

Never commit `.dev.vars`, production secrets, real customer data, or real delivery records.
