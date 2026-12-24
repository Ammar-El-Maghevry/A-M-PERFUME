-- Step 3 of 3. Run as amperfume_owner after 01_schema.sql. Safe to run again.
-- amperfume_app gets named rights on named tables: no TRUNCATE, no ownership, no schema changes.
-- DELETE is given only where the shop really removes rows. Products, categories and users are
-- switched off with their "active" column, and orders are kept.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL ROLE amperfume_owner;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, amperfume_app;

GRANT SELECT, INSERT, UPDATE ON
    users, categories, products, orders, notifications, site_settings TO amperfume_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON
    addresses, cart_items, wishlist_items, product_images TO amperfume_app;

-- What was bought, at which price, and who changed what: written once, never rewritten.
GRANT SELECT, INSERT ON order_items, order_status_history, audit_log TO amperfume_app;
COMMIT;
