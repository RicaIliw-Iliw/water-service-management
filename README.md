# Water Service Management System

A full-stack CRUD web app for recording and tracking water-service concerns reported by residents, such as leaks, low pressure, interruptions, water quality issues, and billing concerns.

**Built with:** React (Vite), Node.js/Express, PostgreSQL on Supabase, and Vercel.

- **Live app:** https://water-service-management-web.vercel.app
- **Live API:** https://water-service-management-server.vercel.app/api/concerns
- **GitHub:** https://github.com/RicaIliw-Iliw/water-service-management
- **Team and roles:** Add each team member's name and role here.

## What the app does

Residents report water problems. An administrator reviews each concern, sets its priority, and assigns a personnel member. Personnel update the progress and record the service action. Everyone works with the same data from one database.

## Account selector (demo)

The header has a **View as** dropdown with Admin, Resident, and Personnel. Every account type works only with the `service_concerns` table.

| Account | Can do |
|---|---|
| Admin | List, search, filter, view, edit (priority, personnel, status), and delete |
| Resident | See only their own concerns and add (report) a new one. It starts as Pending with a blank priority |
| Personnel | See only concerns assigned to them, update the status (In Progress or Resolved), and record a service action |

The selected account is sent to the API in the `X-Role` and `X-User-Id` headers, and the API enforces the rules. For example, a resident calling `DELETE` gets `403`. This project has no login, so the selector is a demo and not real authentication. With no headers, the API acts as Admin.

## Main table: `service_concerns`

| Column | Type | Rules |
|---|---|---|
| `id` | SERIAL | Primary key |
| `resident_id` | INT | Required; foreign key to `residents.id` |
| `concern_type` | VARCHAR(50) | Required; Low Pressure, Billing, Damaged Pipes, Water Interruption, Water Quality, or Other |
| `description` | TEXT | Required; 5–1000 characters |
| `location` | VARCHAR(255) | Optional |
| `priority` | VARCHAR(20) | Optional; Low, Medium, or High (blank until an Admin sets it) |
| `status` | VARCHAR(30) | Required; Pending, Assigned, In Progress, or Resolved |
| `date_reported` | DATE | Required; cannot be in the future |
| `created_at` / `updated_at` | TIMESTAMP | Set automatically |

The app also reads `residents` and `personnel` for form options. Assigned personnel are recorded in `assignments`, which keeps assignment history. Service actions are stored in `service_actions`.

**Business rules** (checked in the browser and in the API): a Pending concern has no assigned personnel, every other status needs one, and a concern can only be Resolved after a service action is recorded.

## API

| Method | Route | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/api/concerns?q=&status=&type=` | List concerns, newest first; supports search and filters | 200 + array | 500 |
| GET | `/api/concerns/:id` | Get one concern with its service actions | 200 + object | 404, 500 |
| POST | `/api/concerns` | Create a concern (Resident only) | 201 + new record | 400, 403, 500 |
| PUT | `/api/concerns/:id` | Update a concern (Admin: all fields; Personnel: status and action) | 200 + updated record | 400, 403, 404, 409, 500 |
| DELETE | `/api/concerns/:id` | Delete a concern (Admin only) | 204 | 403, 404, 500 |
| GET | `/api/residents` | Get resident options | 200 + array | 500 |
| GET | `/api/personnel` | Get personnel options | 200 + array | 500 |

Example validation error:

```json
{
  "error": "Please fix the highlighted fields",
  "errors": ["Description is required"]
}
```

## Run locally

1. **Database:** in Supabase open the SQL Editor, run `database/supabase_schema.sql`, then run `database/sample_data.sql` once. Run the `setval` lines at the bottom of the schema file to reset the ID counters.
2. **API:**

   ```bash
   cd server
   copy .env.example .env      # on Mac or Linux: cp .env.example .env
   # edit .env and put your Supabase Transaction pooler link in DATABASE_URL
   npm install
   npm run dev                 # http://localhost:3000
   ```

3. **Client** (in a new terminal):

   ```bash
   cd client
   npm install
   npm run dev                 # http://localhost:5173
   ```

### Environment variables

| File | Variable | Meaning |
|---|---|---|
| `server/.env.example` | `DATABASE_URL` | Supabase Transaction pooler link (port 6543) |
| | `CLIENT_URL` | The website's address, used for CORS (start with `https://`, no slash at the end) |
| | `PORT` | Local port, default 3000 |
| `client/.env.example` | `VITE_API_URL` | The API's address (start with `https://`, no slash and no `/api` at the end) |

`.env` files are ignored by Git. Never commit or share real values.

## Deploy (Vercel + Supabase)

1. **Supabase:** create the project, run the schema, import the data, and reset the counters.
2. **Server project** (`water-service-management-server`): Root Directory `server`, environment variable `DATABASE_URL`. Deploy, then open `/api/concerns` and check it returns JSON.
3. **Client project** (`water-service-management-web`): Root Directory `client`, environment variable `VITE_API_URL` set to the server's address. Deploy.
4. In the server project add `CLIENT_URL` set to `https://water-service-management-web.vercel.app`, then redeploy the server.
5. Environment variables are read at build time, so redeploy after changing any of them.
6. Check the Supabase dashboard the day before the defense, because free projects pause after about a week of inactivity.

## Changes from the Database project (and why)

- **MySQL to PostgreSQL:** `SERIAL`, `CHECK` constraints instead of `ENUM`, lowercase snake_case names (`SERVICE_CONCERN` became `service_concerns`, `USER_ACCOUNT` became `user_accounts`), and `NOW()` instead of `ON UPDATE`.
- `service_concerns.priority` is now nullable (blank until set), and a `location` column was added.
- `assignments.assignment_status` also allows `'Reassigned'` so history is kept when personnel change. `assignments` and `service_actions` use `ON DELETE CASCADE` from the concern, so deleting a concern removes its own history.
- `notifications.account_id` links to the Admin account that created it (it used to be a personnel ID).
- The seed file `database/sample_data.sql` uses the converted table names. The seed rows have no location or assignments, so every concern starts as Pending until an Admin assigns it.
- **Scope:** the screens use only `service_concerns`. Login, water schedules, and notifications remain in the database but have no screens.

## Security checklist

- **SR1:** placeholders `$1, $2…` in every query (`server/routes/`)
- **SR2:** `.env` is ignored and `.env.example` is committed
- **SR3:** server-side validation on POST and PUT (`server/validate.js`)
- **SR4:** no `dangerouslySetInnerHTML`
- **SR5:** generic errors for the user, details only in `console.error`
- **SR6:** `:id` is checked as a positive whole number
- **SR7:** a strong, unique database password, kept only in `.env` and in Vercel's environment variables

## Screenshots

## Screenshots

### List page
![List page](docs/list.jpg)

### Form with a validation error
![Form with a validation error](docs/form-error.jpg)

### View as dropdown
![View as dropdown](docs/view-as.jpg)

### Phone-size view (360 px)
![Phone-size view](docs/mobile.jpg).

## Known limitations

- The account selector is a demo and not real login security.
- The list has no pagination.