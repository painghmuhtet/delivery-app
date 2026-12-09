-- Fictional F.J. Delivery demo data only. No real people, parcels, or payments.
INSERT OR IGNORE INTO drivers
(id,email,password_hash,first_name,last_name,mobile,house_no,street,city,state,zip,vehicle_type,is_online,status,email_verified,is_demo,outstanding_cod)
VALUES
('fj-demo-driver-01','demo.driver@fjdelivery.test','pending-demo-password-hash','Demo','Driver One','+15035550101','100','Demo Way','Portland','OR','97201','car',1,'ACTIVE',1,1,0),
('fj-demo-driver-02','demo.driver2@fjdelivery.test','pending-demo-password-hash','Demo','Driver Two','+15035550102','200','Sample Ave','Beaverton','OR','97005','bike',1,'ACTIVE',1,1,0);

INSERT OR IGNORE INTO deliveries
(id,reference_number,owner_name,recipient_name,recipient_phone,pickup_addr,drop_addr,parcel_type,payment_method,cod_amount,cod_collected,cod_remitted,status,driver_id,requested_at,is_demo)
VALUES
('fj-demo-del-001','anc:123456789','F.J. Demo Dispatch','Taylor Sample','+15035550201','123 Main St, Portland, OR 97201','456 Oak St, Portland, OR 97205','Small parcel','COD',45.00,0,0,'REQUESTED',NULL,datetime('now','-4 hours'),1),
('fj-demo-del-002','anc:123456790','F.J. Demo Dispatch','Jordan Example','+15035550202','789 Pine St, Portland, OR 97204','321 Elm St, Portland, OR 97209','Document','COD',30.00,0,0,'ACCEPTED','fj-demo-driver-01',datetime('now','-3 hours'),1),
('fj-demo-del-003','anc:123456791','F.J. Demo Dispatch','Casey Test','+15035550203','100 Market St, Beaverton, OR 97005','200 Water St, Hillsboro, OR 97123','Medium parcel','COD',15.50,0,0,'PICKED_UP','fj-demo-driver-02',datetime('now','-2 hours'),1),
('fj-demo-del-004','anc:123456792','F.J. Demo Dispatch','Morgan Demo','+15035550204','50 Oak Ave, Portland, OR 97214','60 Maple Dr, Portland, OR 97215','Large parcel','COD',60.00,1,0,'DELIVERED','fj-demo-driver-01',datetime('now','-1 day'),1),
('fj-demo-del-005','anc:123456793','F.J. Demo Dispatch','Riley Fiction','+15035550205','12 1st St, Portland, OR 97201','34 2nd St, Portland, OR 97202','Small parcel','COD',25.00,1,0,'DELIVERED','fj-demo-driver-02',datetime('now','-2 days'),1);

INSERT OR IGNORE INTO delivery_events(id,delivery_id,status,note)
VALUES
('fj-demo-event-001','fj-demo-del-002','ACCEPTED','Fictional demo event'),
('fj-demo-event-002','fj-demo-del-003','PICKED_UP','Fictional demo event'),
('fj-demo-event-003','fj-demo-del-004','DELIVERED','Fictional demo event'),
('fj-demo-event-004','fj-demo-del-005','DELIVERED','Fictional demo event');
