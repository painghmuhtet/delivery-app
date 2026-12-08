export interface Env {
  DB: D1Database;
  POD_BUCKET: R2Bucket;
  JWT_SECRET: string;
  INTERNAL_API_KEY: string;
  RESEND_API_KEY: string;
  APP_URL: string;
  ADMIN_URL: string;
  R2_PUBLIC_URL: string;
}

export interface Driver {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  mobile: string;
  vehicle_type: string;
  is_online: number;
  status: string;
  email_verified: number;
  verification_token?: string;
  reset_token?: string;
  reset_expires_at?: string;
  outstanding_cod: number;
  created_at: string;
}
