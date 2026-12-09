import { Env, Driver } from '../types';
export async function getDriverByEmail(env:Env,email:string):Promise<Driver|null>{return env.DB.prepare('SELECT * FROM drivers WHERE email=?').bind(email).first<Driver>();}
export async function getDriverById(env:Env,id:string):Promise<Driver|null>{return env.DB.prepare('SELECT * FROM drivers WHERE id=?').bind(id).first<Driver>();}
export async function createDriver(env:Env,driver:Partial<Driver>){
 return env.DB.prepare(`INSERT INTO drivers(id,email,password_hash,first_name,last_name,mobile,vehicle_type,verification_token,is_demo) VALUES(?,?,?,?,?,?,?,?,0)`).bind(driver.id,driver.email,driver.password_hash,driver.first_name,driver.last_name,driver.mobile,driver.vehicle_type||'bike',driver.verification_token).run();
}
export async function verifyDriverEmail(env:Env,token:string){return env.DB.prepare('UPDATE drivers SET email_verified=1,verification_token=NULL WHERE verification_token=?').bind(token).run();}
export async function getDeliveryForDriver(env:Env,id:string,driverId:string){
 return env.DB.prepare(`SELECT dl.* FROM deliveries dl JOIN drivers dr ON dr.id=? AND dl.is_demo=dr.is_demo
 WHERE dl.id=? AND (dl.driver_id=? OR (dl.status='REQUESTED' AND dl.driver_id IS NULL))`).bind(driverId,id,driverId).first();
}
export async function getDeliveriesByDriver(env:Env,driverId:string){
 const {results}=await env.DB.prepare(`SELECT dl.* FROM deliveries dl JOIN drivers dr ON dr.id=? AND dl.is_demo=dr.is_demo
 WHERE dl.driver_id=? OR (dl.status='REQUESTED' AND dl.driver_id IS NULL) ORDER BY dl.requested_at DESC`).bind(driverId,driverId).all(); return results;
}
export async function updateDeliveryStatus(env:Env,id:string,status:string,driverId:string){
 const transitions:Record<string,{previous:string;column:string}>={ACCEPTED:{previous:'REQUESTED',column:'accepted_at'},PICKED_UP:{previous:'ACCEPTED',column:'picked_at'},DELIVERED:{previous:'PICKED_UP',column:'delivered_at'}};
 const t=transitions[status]; if(!t) throw new Error('Unsupported status');
 return env.DB.prepare(`UPDATE deliveries SET status=?,driver_id=?,${t.column}=datetime('now')
 WHERE id=? AND status=? AND (driver_id=? OR driver_id IS NULL)
 AND is_demo=(SELECT is_demo FROM drivers WHERE id=?)`).bind(status,driverId,id,t.previous,driverId,driverId).run();
}
export async function addDeliveryEvent(env:Env,id:string,status:string,note?:string){
 return env.DB.prepare('INSERT INTO delivery_events(id,delivery_id,status,note) VALUES(?,?,?,?)').bind(crypto.randomUUID(),id,status,note||null).run();
}