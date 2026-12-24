# Database setup

The API never creates or changes tables outside local development. A person applies these files, in order:

| File | Run as | What it does |
|---|---|---|
| `00_roles.sql` | server administrator | creates `amperfume_owner` and `amperfume_app` |
| `01_schema.sql` | `amperfume_owner` | tables, unique and check constraints |
| `02_grants.sql` | `amperfume_owner` | lets `amperfume_app` read and write rows |

```bash
# Values come from your password manager. Do not write them in a file in this repository.
export DB_OWNER_PASSWORD DB_APP_PASSWORD
export PGSSLMODE=verify-full PGSSLROOTCERT=/path/to/provider-ca.crt
psql -h HOST -U ADMINISTRATOR  -d amperfume -f backend/db/00_roles.sql
psql -h HOST -U amperfume_owner -d amperfume -f backend/db/01_schema.sql
psql -h HOST -U amperfume_owner -d amperfume -f backend/db/02_grants.sql
```

`psql` 14 or later is needed. Later schema changes: add `03_<what>.sql`, review it, back up, then run
it as `amperfume_owner`. A new table is closed to the API until a `GRANT` names it.
The files expect an empty database. They do not convert tables that Hibernate created earlier.

## Settings of the API

`production.env.example` lists them. Outside `SPRING_PROFILES_ACTIVE=dev` the API refuses to start when:

- `JWT_SECRET`, `DATABASE_URL`, `DB_USERNAME` or `DB_PASSWORD` is missing, short or a placeholder;
- the database address does not contain `sslmode=verify-full`;
- the API would connect as an administrator or as the schema owner;
- Swagger, the H2 console, sample data or automatic schema changes are switched on.

`sslmode=require` is refused because it encrypts without checking who answers.

### First administrator

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (14 to 72 characters) for the first start, sign in, then remove
`ADMIN_PASSWORD`. They are ignored once an administrator exists. Without them none is created.

## Local development

```bash
cp backend/db/compose.env.example .env   # then fill it in; git ignores .env
docker compose up --build
```

PostgreSQL and the API listen on 127.0.0.1 only. The scripts above run by themselves when the data volume
is empty; a volume from an older version keeps its old password and tables.
