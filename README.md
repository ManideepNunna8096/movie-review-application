# Movie Review Application

A full-stack movie browsing, review, and moderation application built with **React, Java, Spring Boot, and MongoDB**. The project connects a React (Vite) frontend to REST APIs implemented with Spring Boot, with movie, user, review, and report data stored in MongoDB.

> **Project status:** Development is complete, and the application has **not been deployed**. It is intended to run locally.

## Screenshots

### Movie Catalog, Search & Filters
![Movie Catalog](docs/screenshots/home-movies.png)

### Movie Details & Banner
![Movie Details](docs/screenshots/movie-details1.png)

### Movie Backdrops & Reviews
![Movie Details Gallery](docs/screenshots/movie-details2.png)

### Review Reporting Flow
![Report Review](docs/screenshots/report-review.png)

### Admin Moderation Panel
![Admin Moderation](docs/screenshots/admin-moderation.png)

## Features

### Movie discovery
- Browse a movie collection with posters and key information.
- Search movie titles using partial, case-insensitive matching.
- Filter movies by available genres.
- Sort movies by title (A–Z or Z–A) and release date (newest or oldest).
- Combine search, genre filtering, and sorting with empty-state feedback.

### Movie details & ratings
- Open a dedicated page for each movie at `/movies/:imdbId`.
- View movie metadata including title, release date, genres, and trailer link.
- Browse a scene/backdrop gallery.
- Display dynamically aggregated average star ratings (`★ X.X / 5`) and total review counts.

### Authentication & accounts
- User registration and sign-in with **BCrypt-hashed passwords**.
- Environment-based administrator account bootstrapping (`admin@local.test`, requiring a 16+ character `APP_ADMIN_PASSWORD`).
- Role-based access control separating regular users from administrators.

### Reviews & moderation
- Submit reviews with a 1–5 star rating (up to 500 characters with a live character counter).
- Display newly submitted reviews immediately without refreshing the page.
- Report inappropriate reviews inline with a custom reason.
- Dedicated **Admin Moderation Panel** (`/admin/reports`) where admins can review open reports and **Hide review** or **Dismiss report**.
- Safe MongoDB `ObjectId` string conversion so report IDs and review IDs render and route cleanly in React.

### Usability and reliability
- Responsive layout across desktop, tablet, and mobile screens.
- Loading, error, and empty-result feedback.
- Defensive handling for missing or malformed movie and review data.
- Cancellation of obsolete movie requests using `AbortController`.
- Keyboard focus visibility and consistent styling across controls.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Routing | React Router |
| Backend | Java 21, Spring Boot, Spring Security (BCrypt), Spring MVC REST controllers |
| Data access | Spring Data MongoDB, `MongoTemplate` |
| Database | MongoDB Atlas / MongoDB Compass |
| API testing | Postman and manual browser testing |
| Development tools | IntelliJ IDEA, Visual Studio Code, Git, GitHub |

## Architecture

The application separates the frontend, API layer, business logic, and persistence layer.

```mermaid
flowchart LR
    UI[React + Vite frontend] -->|HTTP requests| C[Spring Boot REST controllers]
    C --> S[Service layer]
    S --> R[Spring Data MongoDB repository]
    S --> T[MongoTemplate]
    R --> DB[(MongoDB)]
    T --> DB
```

### Request flow

1. The React application sends an HTTP request to a Spring Boot REST endpoint.
2. A controller receives the request and calls the relevant service method.
3. The service uses a repository or `MongoTemplate` to interact with MongoDB.
4. Spring Boot returns the response, and React updates the interface.

For reviews, each movie stores review IDs in `reviewIds`. The frontend reads those IDs and requests each review through the review-by-ID endpoint.

## Project structure

```text
movie-review-application/
├── Data/                 # Movie dataset used during development
├── docs/screenshots/     # Application screenshots for README
├── backend/              # Java and Spring Boot application
│   ├── src/
│   ├── pom.xml
│   └── src/main/resources/application.properties
├── frontend/             # React + Vite application
│   ├── src/
│   ├── package.json
│   └── ...
└── README.md
```

## Run locally

### Prerequisites

Install or prepare the following:

- **Java 21**
- **Maven** (or use the included `mvnw.cmd` wrapper)
- **Node.js and npm**
- **MongoDB Compass** (connected to your MongoDB Atlas cluster or local MongoDB instance)
- Git

### 1. Clone the repository

```bash
git clone [https://github.com/ManideepNunna8096/movie-review-application.git](https://github.com/ManideepNunna8096/movie-review-application.git)
cd movie-review-application
```

### 2. Connect MongoDB with Compass

1. Open **MongoDB Compass** and connect to your MongoDB Atlas cluster or local MongoDB server.
2. Create or select the **`movie-api-db`** database.
3. Import the movie dataset from the `Data/` directory into the `movies` collection if it is not already populated.

### 3. Configure environment variables

Create or update a local `.env` file inside `frontend/` with your MongoDB connection string and settings (never commit real secrets):

```dotenv
ADMIN_BOOTSTRAP_ENABLED=true
APP_ADMIN_EMAIL=admin@local.test
APP_ADMIN_PASSWORD=Your16PlusCharPassword
IMPORT_SAMPLE_MOVIES=false
VITE_API_BASE_URL=http://localhost:8080
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/movie-api-db?retryWrites=true&w=majority
```

**Security note:** Keep `.env` local and confirm that it is excluded from Git in `.gitignore`.

### 4. Start the Spring Boot backend

From the `backend/` folder in PowerShell:

```powershell
.\mvnw.cmd -o spring-boot:run
```

The backend runs at:

```text
http://localhost:8080
```

You can verify the movie collection endpoint in a browser or API client:

```text
GET http://localhost:8080/api/v1/movies
```

### 5. Start the React frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite serves the frontend at:

```text
http://localhost:5173
```

## REST API reference

Base URL for local development: `http://localhost:8080`

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/movies` | Retrieve the movie collection. |
| `GET` | `/api/v1/movies/{imdbId}` | Retrieve a movie by its IMDb ID. |
| `POST` | `/api/v1/reviews` | Create a review and associate it with a movie. |
| `GET` | `/api/v1/reviews/{reviewId}` | Retrieve an individual review by its MongoDB ID. |
| `GET` | `/api/v1/admin/reports` | Retrieve open review reports (Admin only). |
| `PUT` | `/api/v1/admin/reports/{id}` | Moderate a reported review (`HIDE` or `DISMISS`). |

## Movie data model

Movie documents include fields used by the frontend such as:

- `imdbId` — movie identifier used in routes and API requests
- `title` — movie title
- `releaseDate` — release date
- `trailerLink` — trailer URL
- `poster` — poster URL
- `genres` — available genres
- `backdrops` — scene/backdrop image URLs
- `reviewIds` — IDs of reviews associated with the movie

## Verification and quality checks

The project was manually tested across movie discovery, movie details, user registration/sign-in, review creation, rating aggregation, review reporting, and admin moderation workflows.

Frontend quality checks:

```bash
cd frontend
npm run lint
npm run build
```

Git whitespace/error check, from the repository root:

```bash
git diff --check
```

## Known limitations and future improvements

- Automated backend and frontend test suites
- Pagination for larger movie collections
- Production configuration and cloud deployment

## Learning resources and acknowledgment

This project was developed as a hands-on learning project while following freeCodeCamp's course, [Full Stack Development with Java Spring Boot, React, and MongoDB](https://www.youtube.com/watch?v=5PdEmeopJVQ). The backend section is taught by Farhan Hasin Chowdhury and the frontend section by Gavin Lon. I used the course as a learning foundation and extended the application with authentication, star rating aggregation, review reporting, admin moderation, responsive design, and defensive data handling.

---

Thank you for checking out the project!