export const API_BASE_URL = "http://localhost:8080";

export const FIRSTNAME_MIN_LENGTH = 3;
export const FIRSTNAME_MAX_LENGTH = 40;

export const LASTNAME_MIN_LENGTH = 3;
export const LASTNAME_MAX_LENGTH = 40;

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 15;

export const EMAIL_MAX_LENGTH = 40;

export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 20;

// OpenAI calls go through the Vite dev server proxy (see vite.config.js),
// which adds the API key from .env.local
export const OPENAI_BASE_URL = "/openai/v1";
export const OPENAI_MODEL = "gpt-5.4-mini";

// Free forecast APIs (no key) used by the "Should I...?" feature
export const OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
export const OPEN_METEO_AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

// The backend sends dates as "yyyy-MM-dd HH:mm:ss" in this time zone, with no
// offset in the text. Must match spring.jackson.time-zone in the backend's application.yml.
export const SERVER_TIME_ZONE = "America/Toronto";
