-- Set a documented, public password for fictional production demo accounts only.
-- These accounts are isolated by is_demo=1 and must never access real deliveries.
UPDATE drivers
SET password_hash='1c8b7e4a5d2f9036b1a7c4e8f2059d31:b400799d7ac99b6dcff07b99d280a2045e33377d803243fec0f45a10b249f1eb',
    is_demo=1, email_verified=1, status='ACTIVE'
WHERE id='fj-demo-driver-01';

UPDATE drivers
SET password_hash='a7d13f9c2b6048e5f1a3c7d9026b4e81:c07016be7bcd0788aaf347718ac5cec749f47111d1dabf8d102d00b78f0bf702',
    is_demo=1, email_verified=1, status='ACTIVE'
WHERE id='fj-demo-driver-02';

UPDATE deliveries SET is_demo=1
WHERE id IN ('fj-demo-del-001','fj-demo-del-002','fj-demo-del-003','fj-demo-del-004','fj-demo-del-005');
