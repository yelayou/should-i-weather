# WeatherApp — Capstone Cohort 11, Team 5

A weather application built as the Cohort 11 capstone project. Users can look up cities and view current weather conditions, backed by a PostgreSQL database.

## Repository structure

```
.
├── weatherAppBackend/    # Backend service (API + database access)
├── weatherAppFrontend/   # Frontend client
└── docs/
    └── WeatherApp_ERD.png  # Entity Relationship Diagram
```

## Database design

The app uses a PostgreSQL database named `weatherDB` with four tables: **Country**, **City**, **User** and **Weather**.

📄 **[View the full ERD](docs/WeatherApp_ERD.png)**

![WeatherApp ERD](docs/WeatherApp_ERD.png)

### Tables

| Table   | Purpose | Keys |
|---------|---------|------|
| Country | Countries, identified by a two-letter country code | PK `countryId` |
| City    | Cities with name, timezone and coordinates (`latitude`, `longitude`) and an external `weatherCityId` | PK `cityId`, FK `countryId` → Country |
| User    | Registered users: name, contact details, credentials, email verification status | PK `userId`, UK `username`, UK `emailId` |
| Weather | Weather snapshots: status, description, icon, sunrise/sunset, temperature (current, feels-like, min, max), pressure, humidity, visibility, wind, cloud cover | PK `weatherId`, FK `cityId` → City, FK `userId` → User |

### Relationships

- **Country 1 → \* City** — a country contains many cities.
- **City 1 → \* Weather** — a city has many weather records.
- **User 1 → \* Weather** — a user has many weather records.

All columns are `NOT NULL`. Timestamps (`sunrise`, `sunset`, `createdOn`, `updatedOn`) are stored as `timestamp without time zone`.

## Getting started

Setup instructions for the backend and frontend will be added as each part of the project is built.
