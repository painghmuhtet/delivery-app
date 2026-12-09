-- Enforce the demo marker on the fictional records used by the demo password migration.
UPDATE drivers SET is_demo=1 WHERE id IN ('fj-demo-driver-01','fj-demo-driver-02');
UPDATE deliveries SET is_demo=1 WHERE id IN ('fj-demo-del-001','fj-demo-del-002','fj-demo-del-003','fj-demo-del-004','fj-demo-del-005');
