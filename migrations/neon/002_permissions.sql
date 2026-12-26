BEGIN;
CREATE ROLE wedding_app LOGIN NOINHERIT;
GRANT CONNECT ON DATABASE neondb TO wedding_app;
GRANT USAGE ON SCHEMA wedding TO wedding_app;
GRANT SELECT (id, first_name, last_name, invitation_id, is_plus_one)
    ON wedding.guests TO wedding_app;
GRANT SELECT (id, label) ON wedding.invitations TO wedding_app;
GRANT SELECT ON wedding.meal_options TO wedding_app;
GRANT SELECT ON wedding.settings TO wedding_app;
GRANT SELECT (guest_id, attending, meal_option_id, gluten_free, vegan, updated_at)
    ON wedding.rsvps TO wedding_app;
GRANT INSERT (guest_id, attending, meal_option_id, gluten_free, vegan, updated_at),
      UPDATE (attending, meal_option_id, gluten_free, vegan, updated_at)
    ON wedding.rsvps TO wedding_app;
COMMIT;
