# F.J. Delivery App

Driver portal and API for the F.J. delivery service in the United States.

## Architecture
- Driver web portal: GitHub Pages at https://app.mmapp.store
- API: Cloudflare Worker `delivery-api` at https://delivery-api.painghmuhtet.workers.dev
- Database: Cloudflare D1 `delivery-app`
- Proof-of-delivery storage: Cloudflare R2 `delivery-app`

## Deployments
The Pages workflow publishes only the `public/` directory. API source, migrations, and Wrangler configuration are not published as static website files.
The Worker is deployed separately to Cloudflare. Do not treat a successful Pages deployment as an API deployment.

## Production secrets
Set these in Cloudflare Worker Secrets, never in Git:
- `JWT_SECRET`: unique random secret, at least 32 characters.
- `RESEND_API_KEY`: valid Resend API key. Registration email verification remains unavailable until this is configured with a verified sender domain.

## Database migrations
Apply migrations in this order:
1. `0001_initial.sql` — schema
2. `0002_seed_demo.sql` — fictional demo accounts and deliveries
3. `0003_demo_isolation.sql` — explicitly marks demo fixtures
4. `0004_demo_passwords.sql` — sets public test password hashes

Never apply migrations to a database that contains unverified production records. The current D1 database was checked before initialization and had zero tables.

## Demo driver accounts
These are public, fictional test accounts, isolated from real records by `is_demo=1`. Demo COD values are simulated only; no cash or real parcel is involved.

| Email | Password |
|---|---|
| `demo.driver@fjdelivery.test` | `FJDemo2026!` |
| `demo.driver2@fjdelivery.test` | `FJDemo2026!` |

Never use these credentials for real driver accounts.

## API endpoints
- `GET /health` and `GET /api/health`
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
# Replace local-only placeholders.
npm run dev
```

Never commit `.dev.vars`, production secrets, real customer data, or real delivery records.
