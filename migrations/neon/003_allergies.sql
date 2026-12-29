BEGIN;
GRANT SELECT (dietary_notes),
      INSERT (dietary_notes),
      UPDATE (dietary_notes)
    ON wedding.rsvps TO wedding_app;
COMMIT;
