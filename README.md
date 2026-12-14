# Water Service Management System

A full-stack CRUD web app for recording and tracking **water-service concerns** reported by residents (leaks, low pressure, interruptions, water quality, billing). Built on our Database project.
**React (Vite) · Node/Express · PostgreSQL on Supabase · hosted on Vercel**

- **Live app:** _https://your-app.vercel.app_  ← replace
- **Live API:** _https://your-api.vercel.app/api/concerns_  ← replace
- **Team & roles:** _Name – role (e.g. database/API), Name – role (e.g. React UI) …_  ← replace

## Major table: `service_concerns` (full CRUD)
| Column | Type | Rules |
|---|---|---|
| id | SERIAL | primary key |
| resident_id | INT | required, FK → `residents.id` (dropdown, read-only table) |
| concern_type | VARCHAR(50) | required; Low Pressure, Billing, Damaged Pipes, Water Interruption, Water Quality, Other |
| description | TEXT | required, 5–1000 characters |
| location | VARCHAR(255) | optional |
| priority | VARCHAR(20) | optional; Low, Medium, High (blank until set) |
| status | VARCHAR(30) | required; Pending, Assigned, In Progress, Resolved |
| date_reported | DATE | required, not in the future |
| created_at / updated_at | TIMESTAMP | automatic |

Read-only lookups: `residents` (name in list/forms) and `personnel` (assigned personnel dropdown). The assigned personnel is stored in `assignments` (one row per assignment, history kept).

## API
| Method | Route | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/api/concerns?q=&status=&type=` | List, newest first, search + filters | 200 + array | 500 |
| GET | `/api/concerns/:id` | One concern | 200 + object | 404, 500 |
| POST | `/api/concerns` | Create | 201 + new record | 400, 500 |
| PUT | `/api/concerns/:id` | Update | 200 + updated record | 400, 404, 500 |
| DELETE | `/api/concerns/:id` | Delete | 204 | 404, 500 |
| GET | `/api/residents`, `/api/personnel` | Dropdown options | 200 + array | 500 |

Error shape: `{ "error": "Please fix the highlighted fields", "errors": ["Description is required"] }`

## Run locally
```bash
# 1. Database: Supabase -> SQL Editor -> run database/supabase_schema.sql, then import your CSV data
#    (or run database/sample_data.sql for a small sample). Reset the ID counters (see the bottom of the schema file).
# 2. API
cd server && cp .env.example .env     # paste your Supabase pooler URL as DATABASE_URL
npm install && npm run dev            # http://localhost:3000
# 3. Client (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173
```
### Environment variables
`server/.env.example`: `DATABASE_URL` (Supabase transaction pooler, port 6543), `CLIENT_URL` (the client's URL, for CORS), `PORT`.
`client/.env.example`: `VITE_API_URL` (the server's Vercel URL, no trailing slash or `/api`).
`.env` files are git-ignored; never commit or share real values.

## Deploy (Vercel + Supabase)
1. Supabase: new project (Singapore region) → run the schema → import data → reset counters.
2. Vercel project **server**: Root Directory `server`, env var `DATABASE_URL` → deploy → open `/api/concerns`.
3. Vercel project **client**: Root Directory `client`, env var `VITE_API_URL` = the server URL → deploy.
4. Add `CLIENT_URL` = the client URL to the server project → redeploy the server.
5. Check the Supabase dashboard the day before the defense (free projects pause after about a week of inactivity).

## Changes from the Database project (and why)
- MySQL → PostgreSQL: `SERIAL`, `CHECK` constraints instead of ENUM, snake_case lowercase table/column names (`SERVICE_CONCERN` → `service_concerns`, `USER_ACCOUNT` → `user_accounts`, …), `NOW()` instead of `ON UPDATE`.
- `service_concerns.priority` is now nullable (blank until set); `location` column added (it was missing from the MySQL table).
- `assignments.assignment_status` also allows `'Reassigned'`, so history is kept when personnel change; `assignments` and `service_actions` now use `ON DELETE CASCADE` from the concern, so deleting a concern removes its own history.
- `notifications.account_id` links to the Admin **account** that created it (was a personnel id).
- Scope: this app uses only the concerns table with full CRUD. Login/roles, water schedules and notifications remain in the database but have no screens here.
- Business rules enforced in the API and the form: Pending concerns have no personnel; any other status requires one.

## Security checklist
SR1 placeholders `$1, $2…` in every query (`server/routes/`) · SR2 `.env` ignored, `.env.example` committed · SR3 server validation on POST/PUT (`server/validate.js`) · SR4 no `dangerouslySetInnerHTML` · SR5 generic errors to the user, details via `console.error` · SR6 `:id` checked as a positive whole number · SR7 use a strong, unique database password.

## Screenshots
_Add: list page · add/edit form with a validation error · phone-size (360 px) view._
