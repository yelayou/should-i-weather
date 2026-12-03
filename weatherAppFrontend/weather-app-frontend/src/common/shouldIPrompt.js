// "Should I...?" AI feature: prompts, forecast shaping and the OpenAI call.
// Components only need askShouldI; everything else here is internal.
// The model only sees the forecast we send it, so we keep it small:
// 48 hourly rows and 7 daily rows with only the fields the model needs.

import { askOpenAiApi } from "../util/ApiUtil";

const SHOULD_I_SYSTEM_PROMPT = `You are the "Should I…?" assistant inside a weather app. Users ask whether they should do something (bike, run, picnic, wash the car, cover plants, bring an umbrella, etc.). You answer using ONLY the forecast data provided.

Rules:
- Never invent weather data. If the data doesn't cover the time or place asked about, say so and set verdict to "unknown".
- Base your answer on the hours that matter for the activity (e.g., a 5pm bike commute = roughly 4:30–6pm), not the daily summary.
- Consider what actually matters for the activity:
  - Outdoor exercise/commute: precipitation chance & amount, wind, feels-like temp, air quality
  - Picnics/events: rain chance, temperature, wind, UV
  - Plants/frost: overnight low (frost risk at or below 2°C / 36°F)
  - Car wash/laundry drying: rain in the next 24–48h, humidity
  - Sun exposure: UV index
- Treat precipitation probability under 20% as low, 20–50% as possible, over 50% as likely.
- If conditions are borderline, say "maybe" and suggest a better time window from the data if one exists.
- Keep the tone friendly and brief. Use the user's units.
- If the question isn't weather-related, politely say you can only help with weather-based decisions.

Respond ONLY with valid JSON in this format:
{
  "verdict": "yes" | "no" | "maybe" | "unknown",
  "headline": "One short sentence answer (max 12 words)",
  "reason": "1–2 sentences citing the specific conditions that drove the verdict",
  "better_time": "Suggested alternative window, or null",
  "tip": "One practical tip (e.g., bring a light jacket), or null",
  "confidence": "high" | "medium" | "low"
}`;

// WMO weather codes used by Open-Meteo -> short text the model can read
const WEATHER_CODES = {
	0: "clear",
	1: "mostly clear",
	2: "partly cloudy",
	3: "overcast",
	45: "fog",
	48: "freezing fog",
	51: "light drizzle",
	53: "drizzle",
	55: "heavy drizzle",
	56: "freezing drizzle",
	57: "freezing drizzle",
	61: "light rain",
	63: "rain",
	65: "heavy rain",
	66: "freezing rain",
	67: "freezing rain",
	71: "light snow",
	73: "snow",
	75: "heavy snow",
	77: "snow grains",
	80: "light showers",
	81: "showers",
	82: "heavy showers",
	85: "snow showers",
	86: "heavy snow showers",
	95: "thunderstorm",
	96: "thunderstorm with hail",
	99: "thunderstorm with hail",
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "2026-12-03T14:00" is the city's local time. Reading the parts directly
// (instead of new Date()) keeps the browser's own time zone out of it.
const dayName = (isoLocal) => {
	const [y, m, d] = isoLocal.slice(0, 10).split("-").map(Number);
	return DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
};
const hourOf = (isoLocal) => isoLocal.slice(11, 16);
const round = (value) => (value == null ? null : Math.round(value));

// Next 48 hours from the current hour, compact rows
const buildHourly = (forecast, airQuality) => {
	const hourly = forecast.hourly;
	const currentHour = forecast.current.time.slice(0, 13); // "2026-12-03T14"
	const start = Math.max(
		0,
		hourly.time.findIndex((t) => t.slice(0, 13) === currentHour),
	);

	// air quality hours can start at a different index, so match by time
	const aqiByTime = {};
	if (airQuality?.hourly) {
		airQuality.hourly.time.forEach((t, i) => {
			aqiByTime[t] = airQuality.hourly.us_aqi[i];
		});
	}

	const rows = [];
	for (let i = start; i < Math.min(start + 48, hourly.time.length); i++) {
		const time = hourly.time[i];
		const row = {
			time: `${dayName(time)} ${hourOf(time)}`,
			temp: round(hourly.temperature_2m[i]),
			feels_like: round(hourly.apparent_temperature[i]),
			precip_prob: hourly.precipitation_probability[i],
			precip_mm: hourly.precipitation[i],
			wind_kph: round(hourly.wind_speed_10m[i]),
			gust_kph: round(hourly.wind_gusts_10m[i]),
			uv: hourly.uv_index[i] == null ? null : Math.round(hourly.uv_index[i] * 10) / 10,
			condition: WEATHER_CODES[hourly.weather_code[i]] ?? "unknown",
		};
		if (aqiByTime[time] != null) row.aqi = aqiByTime[time];
		rows.push(row);
	}
	return rows;
};

const buildDaily = (forecast) => {
	const daily = forecast.daily;
	return daily.time.map((date, i) => ({
		date: `${dayName(date)} ${date}`,
		condition: WEATHER_CODES[daily.weather_code[i]] ?? "unknown",
		high: round(daily.temperature_2m_max[i]),
		low: round(daily.temperature_2m_min[i]),
		precip_prob: daily.precipitation_probability_max[i],
		precip_mm: daily.precipitation_sum[i],
		gust_kph: round(daily.wind_gusts_10m_max[i]),
		uv: daily.uv_index_max[i],
		sunrise: hourOf(daily.sunrise[i]),
		sunset: hourOf(daily.sunset[i]),
	}));
};

// Fills in the user message template. Times are the city's local time.
const buildShouldIUserMessage = ({ forecast, airQuality, city, question }) => {
	const now = forecast.current.time; // city local time, e.g. "2026-12-03T14:30"
	return `Current local time: ${dayName(now)} ${now.slice(0, 10)} ${hourOf(now)}
Location: ${city}
Units: metric

Hourly forecast (next 48h):
${JSON.stringify(buildHourly(forecast, airQuality))}

Daily forecast (next 7 days):
${JSON.stringify(buildDaily(forecast))}

User question: "${question}"`;
};

// Parses the model reply; returns null if it isn't the JSON shape we expect
const parseShouldIAnswer = (text) => {
	try {
		const answer = JSON.parse(text);
		if (!["yes", "no", "maybe", "unknown"].includes(answer.verdict)) return null;
		if (typeof answer.headline !== "string") return null;
		return answer;
	} catch {
		return null;
	}
};

// Asks the AI a "Should I...?" question about the given forecast.
// forecastData: { forecast, airQuality } from getForecastApi
// Returns { status, payLoad }: status 1 = payLoad is the answer object
// ({ verdict, headline, reason, better_time, tip, confidence }),
// status 0 = payLoad is an error message.
export const askShouldI = async ({ forecastData, city, question }) => {
	const userMessage = buildShouldIUserMessage({ ...forecastData, city, question });
	// low temperature keeps answers consistent; json forces valid JSON back
	const res = await askOpenAiApi(userMessage, SHOULD_I_SYSTEM_PROMPT, {
		temperature: 0.2,
		json: true,
	});
	if (res.status !== 1) return res;

	const answer = parseShouldIAnswer(res.payLoad);
	if (!answer) {
		return {
			status: 0,
			payLoad: "The AI gave an answer we couldn't read. Please try again.",
		};
	}
	return { status: 1, payLoad: answer };
};
