# Supabase Auth Starter API

Simple Node.js + Express + Prisma API wired to Supabase auth. Provides signup/login endpoints using the Supabase service role key and a Prisma-managed `Profile` table.

## Setup
1) Install dependencies:
```
npm install
```

2) Create `.env` from the template:
```
cp example.env .env
```
Fill the values from your Supabase dashboard:
- `SUPABASE_URL`: Project Settings > API > URL (e.g., https://xyzcompany.supabase.co)
- `SUPABASE_SERVICE_ROLE_KEY`: Project Settings > API > Service Role key (server-side only)
- `DATABASE_URL`: Pooler (PgBouncer, port 6543) URI from Settings > Database > Connection string > Pooler. Password must be URL-encoded.
- `DIRECT_URL`: Direct (5432) URI for migrations; copy from the same page. Include `sslmode=require` if provided.
- `PORT`: optional; defaults to 3000

2b) Create a dedicated Prisma DB user in Supabase SQL Editor, then use it in your connection strings. Replace `your_prisma_password` and use the pooler host `*.pooler.supabase.com` on port 5432:
```sql
create user "prisma" with password 'your_prisma_password' bypassrls createdb;
grant "prisma" to "postgres";
grant usage, create on schema public to prisma;
grant all on all tables in schema public to prisma;
grant all on all routines in schema public to prisma;
grant all on all sequences in schema public to prisma;
alter default privileges for role postgres in schema public grant all on tables to prisma;
alter default privileges for role postgres in schema public grant all on routines to prisma;
alter default privileges for role postgres in schema public grant all on sequences to prisma;
```
Then set (URL-encode special chars in the password, `@` → `%40`):
```
DATABASE_URL=postgresql://prisma.<project-ref>:your_prisma_password@aws-1-<region>.pooler.supabase.com:5432/postgres?sslmode=require
DIRECT_URL=postgresql://prisma.<project-ref>:your_prisma_password@aws-1-<region>.pooler.supabase.com:5432/postgres?sslmode=require
```

3) Generate Prisma client and sync the schema to Supabase (creates `Profile` table):
```
npm run prisma:generate
npm run prisma:push
```

4) Run in dev mode with auto-reload (TypeScript via tsx):
```
npm run dev
```
Or run once:
```
npm start
```
Optional type-check/build:
```
npm run check
npm run build
```

## API
Base URL: `http://localhost:3000`

- `GET /health` → `{ "status": "ok" }`
- `GET /db/health` → checks DB connectivity via Prisma `{ "status": "ok", "db": "up" }`
- `POST /auth/signup` → creates a user immediately confirmed
  - body: `{ "email": "user@example.com", "password": "strongpass" }`
- `POST /auth/login` → returns Supabase session and user
  - body: `{ "email":"user@example.com","password":"strongpass" }`

Example login request:
```
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"strongpass"}'
```

## Notes
- The service role key must never be exposed to browsers or mobile apps. Keep it server-side only.
- Supabase auth settings (password rules, email confirmation, etc.) apply as configured in your project.
