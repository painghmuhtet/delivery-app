import { Env, Driver } from '../types';

export async function getDriverByEmail(env: Env, email: string): Promise<Driver | null> {
  return await env.DB.prepare('SELECT * FROM drivers WHERE email = ?').bind(email).first<Driver>();
}

export async function getDriverById(env: Env, id: string): Promise<Driver | null> {
  return await env.DB.prepare('SELECT * FROM drivers WHERE id = ?').bind(id).first<Driver>();
}

export async function createDriver(env: Env, driver: Partial<Driver>) {
  return await env.DB.prepare(`
    INSERT INTO drivers (id, email, password_hash, first_name, last_name, mobile, vehicle_type, verification_token)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    driver.id, driver.email, driver.password_hash, driver.first_name, 
    driver.last_name, driver.mobile, driver.vehicle_type, driver.verification_token
  ).run();
}

export async function verifyDriverEmail(env: Env, token: string) {
  return await env.DB.prepare(`
    UPDATE drivers SET email_verified = 1, verification_token = NULL WHERE verification_token = ?
  `).bind(token).run();
    }
