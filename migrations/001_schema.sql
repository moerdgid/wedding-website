BEGIN;
CREATE SCHEMA wedding;
CREATE TABLE wedding.households (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL,
    address_line_1 TEXT,
    address_line_2 TEXT,
    city TEXT,
    state TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'US',
    notes TEXT
);
CREATE TABLE wedding.invitations (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    household_id INTEGER REFERENCES wedding.households(id),
    label TEXT NOT NULL,
    sent_at TIMESTAMPTZ,
    notes TEXT
);
CREATE TABLE wedding.guests (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    household_id INTEGER REFERENCES wedding.households(id),
    invitation_id INTEGER REFERENCES wedding.invitations(id),
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL DEFAULT '',
    email TEXT,
    phone TEXT,
    is_plus_one BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE wedding.meal_options (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE wedding.rsvps (
    guest_id INTEGER PRIMARY KEY REFERENCES wedding.guests(id),
    attending BOOLEAN NOT NULL,
    meal_option_id TEXT REFERENCES wedding.meal_options(id),
    gluten_free BOOLEAN NOT NULL DEFAULT FALSE,
    vegan BOOLEAN NOT NULL DEFAULT FALSE,
    dietary_notes TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        (attending AND meal_option_id IS NOT NULL)
        OR (
            NOT attending
            AND meal_option_id IS NULL
            AND NOT gluten_free
            AND NOT vegan
            AND dietary_notes IS NULL
        )
    )
);
CREATE TABLE wedding.settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    rsvp_status TEXT NOT NULL DEFAULT 'coming_soon'
        CHECK (rsvp_status IN ('coming_soon', 'open', 'closed')),
    rsvp_deadline DATE
);
CREATE INDEX guests_name_idx ON wedding.guests (LOWER(first_name || ' ' || last_name));
CREATE INDEX guests_invitation_idx ON wedding.guests (invitation_id);
INSERT INTO wedding.settings (id) VALUES (1);
INSERT INTO wedding.meal_options (id, label)
VALUES ('pizza_1', 'Pizza option 1 (TBD)'),
       ('pizza_2', 'Pizza option 2 (TBD)'),
       ('pizza_3', 'Pizza option 3 (TBD)'),
       ('no_preference', 'No preference');
COMMIT;
