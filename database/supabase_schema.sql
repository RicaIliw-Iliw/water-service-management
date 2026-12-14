-- Water Service Management System: PostgreSQL schema for Supabase (converted from the MySQL Database project)
-- Run in Supabase: SQL Editor -> paste -> Run. Then import CSV data (lookup tables first).

CREATE TABLE residents (
  id             SERIAL PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  address        VARCHAR(255) NOT NULL,
  contact_number VARCHAR(20),
  email          VARCHAR(100) UNIQUE
);
CREATE TABLE personnel (
  id             SERIAL PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  position       VARCHAR(50) NOT NULL,
  contact_number VARCHAR(20),
  email          VARCHAR(100) UNIQUE
);
CREATE TABLE user_accounts (
  id             SERIAL PRIMARY KEY,
  resident_id    INT UNIQUE REFERENCES residents(id) ON DELETE RESTRICT,
  personnel_id   INT UNIQUE REFERENCES personnel(id) ON DELETE RESTRICT,
  role           VARCHAR(20) NOT NULL CHECK (role IN ('Admin','Personnel','Resident')),
  username       VARCHAR(50) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  account_status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (account_status IN ('Active','Inactive')),
  CHECK ((role='Admin' AND resident_id IS NULL AND personnel_id IS NULL) OR
         (role='Personnel' AND resident_id IS NULL AND personnel_id IS NOT NULL) OR
         (role='Resident' AND resident_id IS NOT NULL AND personnel_id IS NULL))
);

-- MAJOR TABLE (full CRUD in the app)
CREATE TABLE service_concerns (
  id            SERIAL PRIMARY KEY,
  resident_id   INT NOT NULL REFERENCES residents(id) ON DELETE RESTRICT,
  concern_type  VARCHAR(50) NOT NULL CHECK (concern_type IN ('Low Pressure','Billing','Damaged Pipes','Water Interruption','Water Quality','Other')),
  description   TEXT NOT NULL,
  location      VARCHAR(255),
  priority      VARCHAR(20) CHECK (priority IN ('Low','Medium','High')),
  status        VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Assigned','In Progress','Resolved')),
  date_reported DATE NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);
-- Child tables: deleting a concern removes its assignment history and service actions
CREATE TABLE assignments (
  id                SERIAL PRIMARY KEY,
  concern_id        INT NOT NULL REFERENCES service_concerns(id) ON DELETE CASCADE,
  personnel_id      INT NOT NULL REFERENCES personnel(id) ON DELETE RESTRICT,
  assigned_date     TIMESTAMP NOT NULL DEFAULT NOW(),
  assignment_status VARCHAR(30) NOT NULL CHECK (assignment_status IN ('Assigned','In Progress','Completed','Reassigned'))
);
CREATE TABLE service_actions (
  id                 SERIAL PRIMARY KEY,
  concern_id         INT NOT NULL REFERENCES service_concerns(id) ON DELETE CASCADE,
  personnel_id       INT NOT NULL REFERENCES personnel(id) ON DELETE RESTRICT,
  action_description TEXT NOT NULL,
  action_date        TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE water_schedules (
  id              SERIAL PRIMARY KEY,
  personnel_id    INT NOT NULL REFERENCES personnel(id) ON DELETE RESTRICT,
  area            VARCHAR(100) NOT NULL,
  schedule_date   DATE NOT NULL,
  start_time      TIME NOT NULL,
  end_time        TIME NOT NULL,
  schedule_status VARCHAR(30) NOT NULL CHECK (schedule_status IN ('Active','Changed','Cancelled')),
  CHECK (end_time > start_time)
);
CREATE TABLE notifications (
  id                SERIAL PRIMARY KEY,
  account_id        INT NOT NULL REFERENCES user_accounts(id) ON DELETE RESTRICT,
  title             VARCHAR(150) NOT NULL,
  message           TEXT NOT NULL,
  notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('Schedule','Interruption','Service Update','Announcement')),
  date_posted       TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_concern_status_date ON service_concerns (status, date_reported);
CREATE INDEX idx_concern_resident ON service_concerns (resident_id);
CREATE INDEX idx_assignment_concern ON assignments (concern_id, assignment_status);
CREATE INDEX idx_resident_fullname ON residents (full_name);

-- Lock the tables from Supabase's public Data API; the Express API (direct connection) still has full access
ALTER TABLE residents        ENABLE ROW LEVEL SECURITY;
ALTER TABLE personnel        ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_accounts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_concerns ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments      ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_actions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_schedules  ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications    ENABLE ROW LEVEL SECURITY;

-- AFTER importing CSV data (ids included), reset each counter so "Add" does not fail with duplicate key:
-- SELECT setval(pg_get_serial_sequence('residents','id'),        (SELECT MAX(id) FROM residents));
-- SELECT setval(pg_get_serial_sequence('personnel','id'),        (SELECT MAX(id) FROM personnel));
-- SELECT setval(pg_get_serial_sequence('service_concerns','id'), (SELECT MAX(id) FROM service_concerns));
-- SELECT setval(pg_get_serial_sequence('assignments','id'),      (SELECT MAX(id) FROM assignments));
