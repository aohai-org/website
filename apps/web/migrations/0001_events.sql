-- Events, RSVPs, volunteers and staff roles.
-- Apply with: wrangler d1 migrations apply aohai --local   (or --remote)

-- People allowed into the staff area. Sign-in itself is handled by
-- Cloudflare Access (one-time email code); this table decides what each
-- signed-in email may do.
CREATE TABLE staff (
  id          INTEGER PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('admin', 'lead')),
  active      INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE events (
  id                 INTEGER PRIMARY KEY,
  slug               TEXT NOT NULL UNIQUE,
  title              TEXT NOT NULL,
  summary            TEXT NOT NULL,
  description        TEXT NOT NULL DEFAULT '',
  starts_at          TEXT NOT NULL,          -- ISO 8601 with offset, e.g. 2026-12-12T10:00:00+01:00
  ends_at            TEXT,
  venue              TEXT NOT NULL,
  address            TEXT NOT NULL DEFAULT '',
  status             TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled')),
  rsvp_open          INTEGER NOT NULL DEFAULT 1,
  volunteers_open    INTEGER NOT NULL DEFAULT 1,
  attendee_limit     INTEGER,                -- NULL = no limit
  volunteers_needed  INTEGER,
  -- Never shown publicly. Sent by the lead to approved volunteers only.
  whatsapp_group_url TEXT NOT NULL DEFAULT '',
  lead_id            INTEGER REFERENCES staff(id),
  created_by         INTEGER REFERENCES staff(id),
  created_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX events_status_start ON events (status, starts_at);

CREATE TABLE rsvps (
  id          INTEGER PRIMARY KEY,
  event_id    INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  email       TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (event_id, phone)
);

-- event_id NULL = a general offer to volunteer, not tied to one event.
CREATE TABLE volunteers (
  id           INTEGER PRIMARY KEY,
  event_id     INTEGER REFERENCES events(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  phone        TEXT NOT NULL,
  email        TEXT NOT NULL,
  note         TEXT NOT NULL DEFAULT '',
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  reviewed_by  INTEGER REFERENCES staff(id),
  reviewed_at  TEXT,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE UNIQUE INDEX volunteers_event_phone ON volunteers (COALESCE(event_id, 0), phone);

-- Who did what in the staff area, and when automatic clean-up ran.
CREATE TABLE audit_log (
  id         INTEGER PRIMARY KEY,
  actor      TEXT NOT NULL,                  -- staff email, or 'system'
  action     TEXT NOT NULL,
  detail     TEXT NOT NULL DEFAULT '',
  at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX audit_log_at ON audit_log (at);
