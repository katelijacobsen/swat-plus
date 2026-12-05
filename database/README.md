# SWAT+ database (PostgreSQL 18)

Schema built from **"Database Diagram"** in the FigJam board *Database*.

| File | What it does |
|---|---|
| `01_schema.sql` | Creates the enum types, tables, keys, indexes and `updated_at` triggers. Drops and recreates every SWAT+ object, so it can be re-run, but all data is lost. |
| `02_seed.sql` | Lookup data only: `competences`. No personal data. |

## How it runs

- **New, empty Docker volume:** the `postgres` service in `compose.yaml` runs the files in this folder in name order (`01`, then `02`) on its first start.
- **Existing database:** run the files yourself, `01_schema.sql` first, then `02_seed.sql`. Either from the project root:

  ```bash
  docker exec swat-plus psql -U admin -d postgres -v ON_ERROR_STOP=1 -f /docker-entrypoint-initdb.d/01_schema.sql
  docker exec swat-plus psql -U admin -d postgres -v ON_ERROR_STOP=1 -f /docker-entrypoint-initdb.d/02_seed.sql
  ```

  or in DataGrip with a PostgreSQL data source on `127.0.0.1:5433`, database `postgres`, user `admin`: right-click the file → **Run**.

## Tables and types

- **Enum types:** `user_type`, `shift_status`, `booking_status`, `queue_status`
- **Lookup:** `competences`
- **Entities:** `users`, `shifts`, `bookings`, `queues`
- **Junction:** `swat_tutor_competences`, `swat_tutor_shift`, `users_booking`

The Policies × Roles matrix in FigJam is not a table. The backend checks it, using `users.user_type`.

## Where it differs from the diagram

- `user_type` values are `admin`, `coordinator`, `tutor`, `lector`, `student`, the names the backend already uses.
- Dates and times are `timestamptz`, not `bigint` epoch. The backend's soft delete writes a timestamp, which a `bigint` column rejects.
- `users.foreign_key` is left out. With `user_type` as an enum, `users` has no foreign key.
- `users.hashed_password` is not unique. It is not a rule that two hashes must differ.
- `users.mobile_number` is `varchar(8)` with a check for exactly 8 digits. `char(8)` pads shorter values with spaces instead of rejecting them.
- `users.email` is unique without regard to case, and only among users who are not deleted (`users_email_unique`).
- Not drawn in the diagram: a shift must end after it starts, each junction pair is unique, and foreign keys used for lookups have indexes.
