# WeatherApp — Capstone Cohort 11, Team 5

A weather application built as the Cohort 11 capstone project. Users sign up, verify their email, log in, look up the current weather for a city through the OpenWeather API, and save favourite cities.

The backend is a Spring Boot REST API backed by PostgreSQL. The frontend is a React app.

## Project status

| Area | Status |
|------|--------|
| Database schema (Country, City, User, Weather, FavouriteCity) | ✅ Done |
| Backend: user signup, email verification, login (JWT), password reset | ✅ Done |
| Backend: weather lookup (OpenWeather) and weather history | ✅ Done |
| Backend: favourite cities (add, list, remove, max limit) | ✅ Done |
| Frontend: project setup, constants, user session context | ✅ Done |
| Frontend: Login, Sign up, Verify email, Reset password pages | ✅ Done |
| Frontend: protected routes, header navigation, loading indicator, session-expired page | ✅ Done |
| Frontend: welcome page carousel | ✅ Done |
| Frontend: live weather search with error messages | ✅ Done |
| Frontend: weather history page | ✅ Done |
| Frontend: favourite cities (star on the weather card, favourites page, delete) | ✅ Done |

## Repository structure

```
.
├── weatherAppBackend/
│   └── weatherApp/            # Spring Boot REST API (Maven)
├── weatherAppFrontend/
│   └── weather-app-frontend/  # React + Vite client
└── docs/
    ├── WeatherApp_ERD.png     # Entity Relationship Diagram
    ├── FavoriteCity.png       # FavouriteCity table diagram
    └── favoriteCity.sql       # FavouriteCity table schema
```

## Tech stack

**Backend**
- Java 17 and Spring Boot 4.2: Web MVC, Security, Data JPA, Mail, and the WebFlux `WebClient` for calling OpenWeather
- JWT authentication with auth0 `java-jwt`
- Thymeleaf templates for the verification and reset emails
- PostgreSQL, or in-memory H2 with the `test` profile

**Frontend**
- React 19 and Vite
- React Router and Axios
- Formik and Yup for forms
- react-cookie for storing the login session
- Tailwind CSS 4, react-icons and react-hot-toast

## Database design

The app uses a PostgreSQL database named `weatherDB` with five tables: **Country**, **City**, **User**, **Weather** and **FavouriteCity**.

📄 **[View the full ERD](docs/WeatherApp_ERD.png)**

![WeatherApp ERD](docs/WeatherApp_ERD.png)

### Tables

| Table   | Purpose | Keys |
|---------|---------|------|
| Country | Countries, identified by a two-letter country code | PK `countryId` |
| City    | Cities with name, timezone and coordinates (`latitude`, `longitude`) and an external `weatherCityId` | PK `cityId`, FK `countryId` → Country |
| User    | Registered users: name, contact details, credentials, email verification status | PK `userId`, UK `username`, UK `emailId` |
| Weather | Weather snapshots: status, description, icon, sunrise/sunset, temperature (current, feels-like, min, max), pressure, humidity, visibility, wind, cloud cover | PK `weatherId`, FK `cityId` → City, FK `userId` → User |
| FavouriteCity | Cities a user has saved as favourites | PK `favouriteCityId`, FK `cityId` → City, FK `userId` → User |

### Relationships

- **Country 1 → \* City:** a country contains many cities.
- **City 1 → \* Weather:** a city has many weather records.
- **User 1 → \* Weather:** a user has many weather records.
- **User 1 → \* FavouriteCity** and **City 1 → \* FavouriteCity:** a user can save many favourite cities, up to a configured maximum (8 by default).

Timestamps (`sunrise`, `sunset`, `createdOn`, `updatedOn`) are stored as `timestamp without time zone`. The FavouriteCity schema is in [docs/favoriteCity.sql](docs/favoriteCity.sql).

## API endpoints

All endpoints are served from `http://localhost:8080`.

Endpoints marked 🔒 need an `Authorization: Bearer <token>` header. Log in with `POST /user/login` to get a token: it comes back in the `Authorization` header of the response. For email verification and password reset, the token is in the link that the email contains.

### User

| Method | Path | Description |
|--------|------|-------------|
| POST | `/user/signup` | Register a new user and send a verification email |
| GET  | `/user/verify/email` 🔒 | Verify the user's email |
| POST | `/user/login` | Log in; returns the user, with a JWT in the `Authorization` header |
| GET  | `/user/reset/{emailId}` | Send a password reset email |
| POST | `/user/reset?password=` 🔒 | Set a new password |

### Weather

| Method | Path | Description |
|--------|------|-------------|
| GET | `/weathers` 🔒 | Weather history saved by the current user |
| GET | `/weathers/{city}/{save}` 🔒 | Current weather for a city; `save=true` stores it in the user's history |

### Favourite cities

| Method | Path | Description |
|--------|------|-------------|
| POST   | `/favourite/city/{cityId}` 🔒 | Add a city to the user's favourites |
| GET    | `/favourite/cities` 🔒 | List the user's favourite cities and the maximum allowed |
| DELETE | `/favourite/{favouriteCityId}` 🔒 | Remove a favourite city |

## Getting started

### Prerequisites

- Java 17 or later. The Maven wrapper `./mvnw` is included, so you don't need to install Maven.
- Node.js 20.19 or later, and npm
- A PostgreSQL database named `weatherDB`. You only need this for the default `prod` profile.
- An OpenWeather API key
- A Gmail account with an [App password](https://support.google.com/accounts/answer/185833), for sending emails

### Backend configuration

Two local files hold secrets. Both are gitignored, so **never commit them**. Share the values with teammates privately.

1. **`.env`** in `weatherAppBackend/weatherApp/`. Copy [`.env.example`](weatherAppBackend/weatherApp/.env.example) to `.env` and fill in the mail and database values:
   ```
   MAIL_USERNAME=
   MAIL_PASSWORD=
   DB_URL=jdbc:postgresql://<host>:<port>/weatherDB
   DB_USERNAME=
   DB_PASSWORD=
   ```
2. **`config.yml`** in `weatherAppBackend/weatherApp/src/main/resources/`. It holds the app settings, under these keys:
   - `jwt`: `secret`, `expiration`, `issuer`, `audience`, `prefix`, `excluded.urls`
   - `api`: `key` (your OpenWeather key), `base.url`
   - `client`: `url` (the frontend URL), `email.verify.param`, `email.verify.expiration`, `email.reset.param`, `email.reset.expiration`
   - `h2.server.params`: settings for the H2 TCP server, which uses port 9091
   - `favourite.cities.max`: optional, defaults to 8

### Run the backend

```bash
cd weatherAppBackend/weatherApp

# With an in-memory H2 database (no PostgreSQL needed)
./mvnw spring-boot:run -Dspring-boot.run.profiles=test

# With PostgreSQL (default prod profile, uses the DB_* values from .env)
./mvnw spring-boot:run

# Run the tests
./mvnw test
```

The API starts on `http://localhost:8080`. With the `test` profile, all data is lost when the app stops.

### Run the frontend

```bash
cd weatherAppFrontend/weather-app-frontend
npm install
npm run dev
```

The frontend calls the API at `http://localhost:8080`, which is set in `src/common/constants.jsx`.

Open `http://localhost:5173`. Logged-out users can only reach the account pages; any other address redirects to `/login`.

| Page | Path | Login needed |
|------|------|--------------|
| Log in | `/login` | No |
| Sign up | `/signup` | No |
| Verify email (link from the signup email) | `/verify/:verificationCode` | No |
| Forgot password | `/resetEmailLink` | No |
| Reset password (link from the reset email) | `/reset/:verificationToken` | No |
| Welcome page carousel | `/` | Yes |
| Live weather: search a city, add it to favourites with the star | `/currentWeatherData` | Yes |
| Weather history: the user's 10 most recent searches | `/historyWeatherData` | Yes |
| Favourite cities: list and delete favourites | `/favouriteCities` | Yes |

The login session (username and token) is kept in a cookie that expires after 15 minutes. Weather history and favourites are stored in the database, so they are kept across logins and devices. If the token expires, the weather, history and favourites pages show a "session expired" message; refresh the page to go back to the login page.

## Contributing

- Create one branch per task from an up-to-date `master`, named `feature/<topic>`, `fix/<topic>` or `docs/<topic>`. Never push directly to `master`.
- Open a pull request and get it reviewed before merging. Delete the branch once it is merged.
