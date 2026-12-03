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

// Generates a short summary of the given weather record.
// weather: the apiResponse object displayed on the card
// Returns { status, payLoad }: status 1 = payLoad is the summary text,
// status 0 = payLoad is an error message.
export const getWeatherSummary = async ({ weather, city }) => {
	const userMessage = buildSummaryUserMessage({ weather, city });
	// a bit more warmth than "Should I...?" since this is prose, not a verdict
	return askOpenAiApi(userMessage, WEATHER_SUMMARY_SYSTEM_PROMPT, {
		temperature: 0.4,
	});
};
