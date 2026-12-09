# Should I Weather

[![Backend tests](https://github.com/yelayou/should-i-weather/actions/workflows/backend.yml/badge.svg)](https://github.com/yelayou/should-i-weather/actions/workflows/backend.yml)
[![Frontend lint & build](https://github.com/yelayou/should-i-weather/actions/workflows/frontend.yml/badge.svg)](https://github.com/yelayou/should-i-weather/actions/workflows/frontend.yml)

An AI-powered weather app. Instead of only showing numbers, it helps you decide: ask **"Should I…?"** and get a yes, no or maybe based on the real forecast for your city.

![The "Should I…?" dialog answering "Can I bike to work at 5pm?" in Toronto with a "Yes", high confidence, the reason and a tip](docs/should-i-screenshot.jpg)

Built with React, Tailwind CSS and Spring Boot as the Obsidi Academy Cohort 11 capstone project (Team 5). The original team repository is [TheCodeLady/capstone-cohort11-team5](https://github.com/TheCodeLady/capstone-cohort11-team5).

## Features

- **Should I…?** Ask about any plan in the next 7 days, such as "Can I bike to work at 5pm?" or "Should I cover my plants tonight?". The answer has a verdict, the reason with real numbers, a better time if there is one, a tip and a confidence level. It uses the next 48 hours (hour by hour) and 7 days of forecast data, and never makes weather up.
- **AI weather summary:** a plain-language summary of a city's current conditions, which you can regenerate.
- **Compare weather data:** pick two or more saved snapshots and get a side-by-side table with AI insights on what changed.
- **Live weather:** search any city for its current conditions. Sunrise and sunset are shown in the city's own local time.
- **Weather history:** your recent searches as a carousel you can browse with the arrows or the keyboard.
- **Favourite cities:** star a city to save it, up to 8.
- **Accounts:** sign up, verify your email, log in, and reset your password.
- **Accessible UI:** WCAG AA colour contrast, visible keyboard focus, a skip link, accessible dialogs, screen reader announcements, and support for reduced motion.

## Tech stack

**Frontend**
- React 19 and Vite
- Tailwind CSS 4, with a small set of design tokens and shared component classes
- React Router, Axios, Formik and Yup, react-cookie, react-hot-toast, react-markdown
- Tabler Icons and Weather Icons through react-icons
- OpenAI chat completions for the AI features, at a low temperature with JSON output for "Should I…?"
- [Open-Meteo](https://open-meteo.com/) for the hourly forecast and air quality. It's free and needs no key.

**Backend**
- Java 17 and Spring Boot 4.2: Web MVC, Security, Data JPA, Mail, and the WebFlux `WebClient` for calling OpenWeather
- JWT authentication with auth0 `java-jwt`
- Thymeleaf templates for the verification and reset emails
- PostgreSQL, or in-memory H2 with the `test` profile

## How "Should I…?" works

1. When the dialog opens, the app fetches the city's forecast and air quality from Open-Meteo, in the city's local time.
2. It trims the forecast to 48 hourly rows and 7 daily rows, keeping only the fields that matter for decisions: temperature, feels-like, rain chance and amount, wind, gusts, UV, conditions and air quality.
3. It sends that data, the current local time and your question to the model. A system prompt sets the rules: use the hours that matter for the activity, never invent weather, and answer only weather questions.
4. It checks that the JSON reply has a valid verdict before showing it. If not, you see a "try again" message instead of a broken card.

The code is in [`src/common/shouldIPrompt.js`](weatherAppFrontend/weather-app-frontend/src/common/shouldIPrompt.js) and [`src/components/ShouldI/`](weatherAppFrontend/weather-app-frontend/src/components/ShouldI/).

## Repository structure

```
.
├── .github/workflows/         # CI: backend tests, frontend lint & build
├── weatherAppBackend/
│   └── weatherApp/            # Spring Boot REST API (Maven)
├── weatherAppFrontend/
│   └── weather-app-frontend/  # React + Vite client
└── docs/
    ├── should-i-screenshot.jpg # README screenshot of "Should I…?"
    ├── FavoriteCity.png       # FavouriteCity table diagram
    └── favoriteCity.sql       # FavouriteCity table schema
```

## Getting started

### Prerequisites

- Java 17 or later. The Maven wrapper `./mvnw` is included, so you don't need to install Maven.
- Node.js 20.19 or later, and npm
- An OpenWeather API key and an OpenAI API key
- A PostgreSQL database named `weatherDB`. You only need this for the default `prod` profile.
- A Gmail account with an [App password](https://support.google.com/accounts/answer/185833), for sending emails

### Configuration

Three local files hold secrets. All are gitignored, so **never commit them**.

1. **`weatherAppBackend/weatherApp/.env`**: copy [`.env.example`](weatherAppBackend/weatherApp/.env.example) and fill in the mail and database values:
   ```
   MAIL_USERNAME=
   MAIL_PASSWORD=
   DB_URL=jdbc:postgresql://<host>:<port>/weatherDB
   DB_USERNAME=
   DB_PASSWORD=
   ```
2. **`weatherAppBackend/weatherApp/src/main/resources/config.yml`**: the app settings, under these keys:
   - `jwt`: `secret`, `expiration`, `issuer`, `audience`, `prefix`, `excluded.urls`
   - `api`: `key` (your OpenWeather key), `base.url`
   - `client`: `url` (the frontend URL), `email.verify.param`, `email.verify.expiration`, `email.reset.param`, `email.reset.expiration`
   - `h2.server.params`: settings for the H2 TCP server, which uses port 9091
   - `favourite.cities.max`: optional, defaults to 8

   The [backend workflow](.github/workflows/backend.yml) shows an example of the format, with placeholder values.
3. **`weatherAppFrontend/weather-app-frontend/.env.local`**: your OpenAI key:
   ```
   OPENAI_API_KEY=
   ```
   The Vite dev server adds this key to AI requests itself, so it never reaches the browser. Restart `npm run dev` after changing it.

### Run the backend

```bash
cd weatherAppBackend/weatherApp

# With an in-memory H2 database (no PostgreSQL needed; data is lost when it stops)
./mvnw spring-boot:run -Dspring-boot.run.profiles=test

# With PostgreSQL (default prod profile, uses the DB_* values from .env)
./mvnw spring-boot:run
```

The API starts on `http://localhost:8080`.

### Run the frontend

```bash
cd weatherAppFrontend/weather-app-frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Logged-out users can only reach the account pages; any other address redirects to `/login`.

| Page | Path | Login needed |
|------|------|--------------|
| Log in | `/login` | No |
| Sign up | `/signup` | No |
| Verify email (link from the signup email) | `/verify/:verificationCode` | No |
| Forgot password | `/resetEmailLink` | No |
| Reset password (link from the reset email) | `/reset/:verificationToken` | No |
| Welcome | `/` | Yes |
| Live weather, AI summary and Should I…? | `/currentWeatherData` | Yes |
| Weather history and Compare weather data | `/historyWeatherData` | Yes |
| Favourite cities | `/favouriteCities` | Yes |

The login session is kept in a cookie that expires after 15 minutes. Weather history and favourites are stored in the database, so they're kept across logins and devices.

## Tests and checks

Both checks run on GitHub Actions when a push to `main` or a pull request changes their half of the project. The badges at the top show the latest result.

| Area | What runs | Run it locally |
|------|-----------|----------------|
| Backend | JUnit tests on the in-memory H2 `test` profile | `cd weatherAppBackend/weatherApp && ./mvnw test` |
| Frontend | ESLint and a production build | `cd weatherAppFrontend/weather-app-frontend && npm run lint && npm run build` |

The backend tests need a `config.yml`. In CI it's created with placeholder values, because the tests don't call OpenWeather or send email.

## Database design

The app uses a PostgreSQL database named `weatherDB` with five tables: **Country**, **City**, **User**, **Weather** and **FavouriteCity**.

| Table   | Purpose | Keys |
|---------|---------|------|
| Country | Countries, identified by a two-letter country code | PK `countryId` |
| City    | Cities with name, timezone and coordinates (`latitude`, `longitude`) and an external `weatherCityId` | PK `cityId`, FK `countryId` → Country |
| User    | Registered users: name, contact details, credentials, email verification status | PK `userId`, UK `username`, UK `emailId` |
| Weather | Weather snapshots: status, description, icon, sunrise/sunset, temperature (current, feels-like, min, max), pressure, humidity, visibility, wind, cloud cover | PK `weatherId`, FK `cityId` → City, FK `userId` → User |
| FavouriteCity | Cities a user has saved as favourites | PK `favouriteCityId`, FK `cityId` → City, FK `userId` → User |

- **Country 1 → \* City:** a country contains many cities.
- **City 1 → \* Weather** and **User 1 → \* Weather:** each search can be saved as a weather snapshot.
- **User 1 → \* FavouriteCity** and **City 1 → \* FavouriteCity:** a user can save up to 8 favourite cities by default.

The FavouriteCity schema is in [docs/favoriteCity.sql](docs/favoriteCity.sql).

## API endpoints

All endpoints are served from `http://localhost:8080`. Endpoints marked 🔒 need an `Authorization: Bearer <token>` header. `POST /user/login` returns the token in the `Authorization` response header.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/user/signup` | Register a new user and send a verification email |
| GET  | `/user/verify/email` 🔒 | Verify the user's email |
| POST | `/user/login` | Log in; returns the user, with a JWT in the `Authorization` header |
| GET  | `/user/reset/{emailId}` | Send a password reset email |
| POST | `/user/reset?password=` 🔒 | Set a new password |
| GET | `/weathers` 🔒 | Weather history saved by the current user |
| GET | `/weathers/{city}/{save}` 🔒 | Current weather for a city; `save=true` stores it in the user's history |
| POST   | `/favourite/city/{cityId}` 🔒 | Add a city to the user's favourites |
| GET    | `/favourite/cities` 🔒 | List the user's favourite cities and the maximum allowed |
| DELETE | `/favourite/{favouriteCityId}` 🔒 | Remove a favourite city |

The AI features call OpenAI and Open-Meteo from the frontend, so they don't add backend endpoints.

## Credits

Built by Obsidi Academy Cohort 11, Team 5. See the [team repository](https://github.com/TheCodeLady/capstone-cohort11-team5) for the full contribution history.
