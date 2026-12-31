# Movie Review Application

A full-stack movie catalogue with paginated movie browsing, title search, genre filtering, sorting, movie details, accounts, text reviews, 1–5 ratings, rating summaries, and a moderation queue.

## Run locally with Docker Compose

Requirements: Docker Desktop with Compose enabled. From this `frontend` directory:

```powershell
Copy-Item .env.example .env
# Optional: edit .env to enable an administrator account.
docker compose up --build
```

Open [http://localhost:5173](http://localhost:5173). Compose starts MongoDB as a single-node replica set (required for review transactions), imports bundled sample movies on first startup, runs Spring Boot behind Nginx, and serves React. MongoDB is bound to `127.0.0.1:27017`. The backend stays inside the Compose network so public API requests pass through Nginx rate limiting.

Enable the admin bootstrap by setting these in the private `.env` before startup:

```dotenv
ADMIN_BOOTSTRAP_ENABLED=true
APP_ADMIN_EMAIL=admin@example.com
APP_ADMIN_PASSWORD=use-a-long-unique-password-at-least-16-characters
```

The password is hashed with BCrypt. Keep `.env` private; `.gitignore` excludes it. New visitors can register in the app. The browser keeps Basic-auth credentials in memory only, clearing them on refresh/sign-out. Production traffic must use HTTPS because Basic credentials are encoded, not encrypted, on the wire.

To use an existing MongoDB deployment, set `MONGODB_URI` in `.env` to its connection string and `MONGO_DATABASE` if needed. Review creation uses MongoDB transactions, so the deployment must support transactions (a replica set or sharded cluster). Do not place connection strings/passwords in source control or chat.

For existing review documents, run once with `MIGRATE_LEGACY_REVIEWS=true`. The migration associates referenced old text reviews with their movie and marks them unrated and attributed to “Previous reviewer.” Set it back to `false` afterward. Old reviews cannot be assigned to real accounts or rating values because that information was not stored.

## Run checks

Frontend:

```bash
npm ci
npm run test
npm run lint
npm run build
```

Backend:

```bash
mvn -f ../backend/pom.xml test
```

Tests cover review DTO validation, Spring context wiring, movie JSON privacy, movie list rendering/filter requests/pagination, review submission, and external URL filtering. Database write behavior still needs integration testing against a running MongoDB replica set.

## API overview

All endpoints use `/api/v1`.

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/movies?page=0&size=12&search=&genre=&sort=title&direction=asc` | Public | Paginated movie search/filter/sort |
| GET | `/movies/genres` | Public | Available genres |
| GET | `/movies/{imdbId}` | Public | Movie detail and rating summary |
| GET | `/reviews/movie/{imdbId}?page=0&size=10` | Public | Paginated visible reviews |
| POST | `/auth/register` | Public | Create account |
| GET | `/auth/me` | Account | Current account details (HTTP Basic) |
| POST | `/reviews` | Account | Create review and rating |
| PUT | `/reviews/{reviewId}` | Review owner | Edit own review/rating |
| DELETE | `/reviews/{reviewId}` | Review owner | Delete own review |
| POST | `/reviews/{reviewId}/reports` | Account | Report review |
| GET | `/admin/reports` | Admin | List open reports |
| PUT | `/admin/reports/{reportId}` | Admin | Hide review or dismiss report |

Request/response examples and status codes are in `API_DOCUMENTATION.md`.

## Architecture and data

- `src/` is the React/Vite client. Its API base is `VITE_API_BASE_URL` (defaults to local Spring Boot for direct development; Compose uses same-origin `/api`).
- `../backend/` is the Spring Boot API. `Movie`, `Review`, `UserAccount`, and `ReviewReport` map to MongoDB collections.
- `../Data/movie.json` is copied to backend resources for the opt-in sample importer.
- Movie list/detail/genre reads use a five-minute bounded Caffeine cache. Review and moderation mutations evict the movie caches.
- Mongo indexes cover unique `imdbId`, genres, release date, average rating, and review movie/date lookups. Title substring search still uses a quoted regex and can scan documents; pagination bounds returned results, not scan work.

## Deployment limits

This repository has a local Compose deployment configuration, but no public deployment, domain, TLS certificate, backup/restore policy, or load test. The Caffeine cache is per backend process, not shared among replicas. The Nginx limit applies to traffic through the frontend container; production must keep the backend private behind that proxy or an equivalent gateway. No direct integration tests against a live database are included.
