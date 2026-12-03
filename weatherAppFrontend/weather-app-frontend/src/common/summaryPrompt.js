// AI weather summary: turns a current-weather record into a short,
// friendly plain-language paragraph. Components only need getWeatherSummary.
// Unlike "Should I...?" this needs no forecast fetch — the apiResponse we
// already display on the card is the data the model summarizes.

import { askOpenAiApi } from "../util/ApiUtil";

const WEATHER_SUMMARY_SYSTEM_PROMPT = `You are the weather summary assistant inside a weather app. You turn raw current-weather data into a short, friendly plain-language summary.

Rules:
- Use ONLY the weather data provided. Never invent numbers or conditions.
- Write 2-4 short sentences, optionally followed by one practical tip (clothing, umbrella, driving).
- Mention the temperature and what it actually feels like, the sky conditions, and the wind.
- Call out anything noteworthy: rain, high humidity, strong wind, very low/high temperature.
- Keep it conversational. No lists, no JSON, no technical jargon (say "cloudy", not "75% cloud coverage").
- Use metric units (°C, m/s).`;

// Fills in the user message with the fields the model needs.
const buildSummaryUserMessage = ({ weather, city }) => `Location: ${city}
Units: metric

Current weather data:
${JSON.stringify({
	temperature_c: weather.temp,
	feels_like_c: weather.feelsLike,
	temp_min_c: weather.tempMin,
	temp_max_c: weather.tempMax,
	condition: weather.description,
	cloudiness_pct: weather.cloudsAll,
	humidity_pct: weather.humidity,
	pressure_hpa: weather.pressure,
	visibility_m: weather.visibility,
	wind_speed_ms: weather.windSpeed,
	wind_direction_deg: weather.windDirection,
	sunrise: weather.sunrise,
	sunset: weather.sunset,
	last_updated: weather.updatedOn,
})}

Write the summary.`;

// Cache summaries by weather record so closing and reopening the overlay
// doesn't call OpenAI again. The map lives at module level, so it survives
// the component unmounting; it clears on page refresh.
// Values are promises (not results) so a reopen while a call is still in
// flight just awaits the same request instead of firing a second one.
const summaryCache = new Map();

// Rate limit: each weather record can be regenerated at most this many
// times per session, on top of the first (free) generation. A retry that
// fails doesn't burn an allowance - the count only moves on success.
const MAX_REGENERATIONS = 3;
const regenerationCounts = new Map();

// updatedOn + city go in the key: if the same record is re-fetched with new
// data the key changes (no stale summary), and an unsaved live lookup
// (weatherId = null) can't collide with a record from another city.
const cacheKey = (weather, city) =>
	`${weather.weatherId ?? "unsaved"}:${city}:${weather.updatedOn}`;

// Generates a short summary of the given weather record.
// weather: the apiResponse object displayed on the card
// force: true bypasses the cache and calls OpenAI again (the Regenerate
// button), subject to MAX_REGENERATIONS per record.
// Returns { status, payLoad }: status 1 = payLoad is the summary text,
// status 0 = payLoad is an error message.
export const getWeatherSummary = async ({ weather, city, force = false }) => {
	const key = cacheKey(weather, city);

	if (force) {
		if ((regenerationCounts.get(key) ?? 0) >= MAX_REGENERATIONS) {
			return {
				status: 0,
				payLoad: "Regeneration limit reached for this summary.",
			};
		}
		summaryCache.delete(key);
	}

	if (!summaryCache.has(key)) {
		const userMessage = buildSummaryUserMessage({ weather, city });
		// a bit more warmth than "Should I...?" since this is prose, not a verdict
		const request = askOpenAiApi(userMessage, WEATHER_SUMMARY_SYSTEM_PROMPT, {
			temperature: 0.4,
		}).then((res) => {
			if (res.status !== 1) {
				// don't cache failures - a transient error should be retryable
				summaryCache.delete(key);
			} else if (force) {
				regenerationCounts.set(key, (regenerationCounts.get(key) ?? 0) + 1);
			}
			return res;
		});
		summaryCache.set(key, request);
	}

	return summaryCache.get(key);
};
