-- F.J. production demo fixtures. Demo-only accounts and fictional deliveries.
ALTER TABLE drivers ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0;
ALTER TABLE deliveries ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 0;
INSERT OR IGNORE INTO drivers (id,email,password_hash,first_name,last_name,mobile,city,state,zip,vehicle_type,is_online,status,email_verified,is_demo)
VALUES
('fj-demo-driver-01','demo.driver@fjdelivery.test','a1b2c3d4e5f60718293a4b5c6d7e8f90:ad71ed4a4322ed2d87eb6b07008050fb2b77b6c39bc4459db212994540694811','Demo','Driver','+1 503-555-0101','Portland','OR','97201','car',1,'ACTIVE',1,1),
('fj-demo-driver-02','demo.driver2@fjdelivery.test','a1b2c3d4e5f60718293a4b5c6d7e8f90:ad71ed4a4322ed2d87eb6b07008050fb2b77b6c39bc4459db212994540694811','Sample','Courier','+1 503-555-0102','Beaverton','OR','97005','bike',1,'ACTIVE',1,1);
INSERT OR IGNORE INTO deliveries (id,reference_number,owner_name,recipient_name,recipient_phone,pickup_addr,drop_addr,parcel_type,payment_method,cod_amount,status,driver_id,is_demo)
VALUES
('fj-demo-del-001','FJ-DEMO-1001','F.J. Demo','Alex Morgan','+1 503-555-0111','100 SW Main St, Portland, OR 97204','200 SW Morrison St, Portland, OR 97204','document','COD',12.50,'ACCEPTED','fj-demo-driver-01',1),
('fj-demo-del-002','FJ-DEMO-1002','F.J. Demo','Jamie Lee','+1 503-555-0112','500 NW 5th Ave, Portland, OR 97209','700 NW 10th Ave, Portland, OR 97209','box','COD',25.00,'REQUESTED',NULL,1),
('fj-demo-del-003','FJ-DEMO-1003','F.J. Demo','Taylor Reed','+1 503-555-0113','1200 SE Stark St, Portland, OR 97214','900 SE Belmont St, Portland, OR 97214','parcel','PREPAID',0,'PICKED_UP','fj-demo-driver-01',1),
('fj-demo-del-004','FJ-DEMO-1004','F.J. Demo','Casey Park','+1 503-555-0114','1500 NW Bethany Blvd, Beaverton, OR 97006','3000 SW Cedar Hills Blvd, Beaverton, OR 97005','box','COD',18.00,'REQUESTED',NULL,1),
('fj-demo-del-005','FJ-DEMO-1005','F.J. Demo','Riley Chen','+1 503-555-0115','600 Main St, Hillsboro, OR 97123','800 NE 25th Ave, Hillsboro, OR 97124','food','PREPAID',0,'DELIVERED','fj-demo-driver-02',1);
