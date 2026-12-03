// here we import axios and call all the APIs used in the backend
import axios from "axios";
import {
	API_BASE_URL,
	OPENAI_BASE_URL,
	OPENAI_MODEL,
	OPEN_METEO_FORECAST_URL,
	OPEN_METEO_AIR_QUALITY_URL,
} from "../common/constants";

// Note the space after "Bearer" - the backend expects "Bearer <token>".
// Session tokens stored from the login response already include the prefix.
export const frameToken = (token) =>
	token?.startsWith("Bearer ") ? token : `Bearer ${token}`;

const frameResponse = (
	reqStatus = 0,
	reqPayLoad = "Invalid request. Please try again later.",
) => {
	return {
		status: reqStatus,
		payLoad: reqPayLoad,
	};
};

export const signUpApi = async (
	firstName,
	lastName,
	username,
	phone,
	emailId,
	password,
) => {
	let response = frameResponse();

	try {
		const url = `${API_BASE_URL}/user/signup`;
		const apiResponse = await axios.post(url, {
			firstName,
			lastName,
			username,
			phone,
			emailId,
			password,
		});
		if (apiResponse.status === 200) {
			response = frameResponse(1);
		}
	} catch (err) {
		if (err.response) {
			response = frameResponse(0, err.response.data.message);
		}
		console.log(err);
	}

	return response;
};

export const verifyEmailApi = async (token) => {
	let response = frameResponse();

	try {
		const url = `${API_BASE_URL}/user/verify/email`;
		const headers = { Authorization: `Bearer ${token}` };

		const apiResponse = await axios.get(url, { headers });

		if (apiResponse.status === 200) {
			response = frameResponse(1, apiResponse.data);
		}
	} catch (err) {
		if (err.response) {
			response = frameResponse(0, err.response.data.message);
		} else {
			console.log(err);
		}
	} finally {
		// eslint-disable-next-line no-unsafe-finally
		return response;
	}
};
export const resetEmailLinkApi = async (emailId) => {
	let response = frameResponse();

	try {
		const url = `${API_BASE_URL}/user/reset/${encodeURIComponent(emailId)}`;
		const apiResponse = await axios.get(url);
		if (apiResponse.status === 200) {
			response = frameResponse(1);
		}
	} catch (err) {
		if (err.response) {
			response = frameResponse(0, err.response.data.message);
		}
		console.log(err);
	}

	return response;
};

export const resetPasswordApi = async (token, password) => {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/reset`;
    const headers = { Authorization: frameToken(token) };
    const apiResponse = await axios.post(url, null, {
      headers,
      params: { password },
    });
    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (err) {
    if (err.response) {
      response = frameResponse(0, err.response.data.message);
    } else {
      console.log(err);
    }
  }

  return response;
};
export const loginApi = async (username, password) => {
	let response = frameResponse();
	try {
		const url = `${API_BASE_URL}/user/login`;
		const apiResponse = await axios.post(url, { username, password });
		if (apiResponse.status === 200) {
			const payLoad = {
				token: apiResponse.headers.authorization,
				username: apiResponse.data.username,
			};
			response = frameResponse(1, payLoad);
		}
	} catch (err) {
		if (err.response?.data?.message) {
			response = frameResponse(0, err.response.data.message);
		}
	}
	return response;
};

export const getWeatherDataApi = async (token, location, save) => {
	// backend route: GET /weathers/{city}/{save}
	const url = `${API_BASE_URL}/weathers/${encodeURIComponent(location)}/${save}`;
	const headers = { headers: { Authorization: frameToken(token) } };
	const apiResponse = await axios.get(url, headers);

	return apiResponse;
};

export const getHistoryWeatherDataApi = async (token) => {
	let response;

	const url = `${API_BASE_URL}/weathers`;
	const headers = { headers: { Authorization: frameToken(token) } };

	try {
		const apiResponse = await axios.get(url, headers);
		if (apiResponse.status === 200) {
			response = apiResponse.data;
		}
	} catch (err) {
		console.log(err);
		response = err;
	}

	return response;
};

// Favourite cities
// Each function returns { status, payLoad, tokenExpired }:
// status 1 = success (payLoad holds the data), status 0 = error (payLoad holds the message)
const frameFavouriteError = (err, defaultMessage) => {
	console.log(err);
	return {
		...frameResponse(0, err.response?.data?.message || defaultMessage),
		tokenExpired: err.response?.status === 401,
	};
};

// GET /favourite/cities -> { favouriteCities: [...], maxFavouriteCities }
export const getFavouriteCitiesApi = async (token) => {
	try {
		const url = `${API_BASE_URL}/favourite/cities`;
		const headers = { headers: { Authorization: frameToken(token) } };
		const apiResponse = await axios.get(url, headers);
		return frameResponse(1, apiResponse.data);
	} catch (err) {
		return frameFavouriteError(err, "Unable to load favourite cities");
	}
};

// DELETE /favourite/{favouriteCityId}
export const deleteFavouriteCityApi = async (token, favouriteCityId) => {
	try {
		const url = `${API_BASE_URL}/favourite/${favouriteCityId}`;
		const headers = { headers: { Authorization: frameToken(token) } };
		const apiResponse = await axios.delete(url, headers);
		return frameResponse(1, apiResponse.data);
	} catch (err) {
		return frameFavouriteError(err, "Unable to delete favourite city");
	}
};

// POST /favourite/city/{cityId}
export const createFavouriteCityApi = async (token, cityId) => {
	try {
		const url = `${API_BASE_URL}/favourite/city/${cityId}`;
		const headers = { headers: { Authorization: frameToken(token) } };
		const apiResponse = await axios.post(url, null, headers);
		return frameResponse(1, apiResponse.data);
	} catch (err) {
		return frameFavouriteError(err, "Unable to add favourite city");
	}
};

// OpenAI
// POST /openai/v1/chat/completions -> forwarded by the Vite dev server proxy,
// which adds the API key. No Authorization header is sent from the browser.
// Returns { status, payLoad }: status 1 = payLoad is the reply text,
// status 0 = payLoad is a safe error message and code identifies the failure.
// options.temperature: lower = more consistent answers (e.g. 0.2)
// options.json: true forces the model to reply with a valid JSON object
export const askOpenAiApi = async (prompt, systemPrompt = "", options = {}) => {
	try {
		const messages = [];
		if (systemPrompt) {
			messages.push({ role: "system", content: systemPrompt });
		}
		messages.push({ role: "user", content: prompt });

		const url = `${OPENAI_BASE_URL}/chat/completions`;
		const body = { model: OPENAI_MODEL, messages };
		if (options.temperature !== undefined) {
			body.temperature = options.temperature;
		}
		if (options.json) {
			body.response_format = { type: "json_object" };
		}
		const apiResponse = await axios.post(url, body);
		const content = apiResponse.data?.choices?.[0]?.message?.content;
		// A successful HTTP response may still contain no usable reply.
		if (typeof content !== "string" || !content.trim()) {
			return { ...frameResponse(0, "The AI service returned an empty response. Please retry."), code: "EMPTY_RESPONSE" };
		}
		return frameResponse(1, content);
	} catch (err) {
		// Map failures to safe messages without logging or exposing raw server errors.
		let code = "API_ERROR";
		let message = "Unable to reach the AI service. Please retry.";
		// The Vite proxy rejects missing or blank server-side configuration.
		if (err?.response?.status === 503 && err.response?.data?.code === "CONFIGURATION_ERROR") {
			code = "CONFIGURATION_ERROR";
			message = "The AI service is not configured. Update local configuration and restart Vite, then retry.";
		} else if (err?.response?.status === 401 || err?.response?.status === 403) {
			code = "AUTH";
			message = "Check the AI service configuration and permissions, then retry.";
		} else if (err?.response?.status === 429) {
			code = "RATE_LIMIT";
			message = "The AI service is busy. Please wait and retry.";
		} else if (err?.code === "ERR_CANCELED" || err?.name === "AbortError") {
			code = "ABORTED";
			message = "The AI request was cancelled.";
		} else if (!err?.response && (err?.request || err?.code === "ERR_NETWORK")) {
			code = "NETWORK";
			message = "Check your connection or proxy and retry.";
		}
		return { ...frameResponse(0, message), code };
	}
};

// Forecast (Open-Meteo: free, no API key)
// Our backend only stores current weather, so "Should I...?" gets its hourly and
// daily forecast straight from Open-Meteo using the city's coordinates.
// Times come back in the city's local time zone (timezone=auto).
// Returns { status, payLoad }: status 1 = payLoad is { forecast, airQuality },
// status 0 = payLoad is an error message. airQuality is null if that call fails.
export const getForecastApi = async (latitude, longitude) => {
	try {
		const forecastRequest = axios.get(OPEN_METEO_FORECAST_URL, {
			params: {
				latitude,
				longitude,
				timezone: "auto",
				forecast_days: 7,
				current: "temperature_2m",
				hourly:
					"temperature_2m,apparent_temperature,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,uv_index,weather_code",
				daily:
					"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_gusts_10m_max,uv_index_max,sunrise,sunset",
			},
		});
		const airQualityRequest = axios
			.get(OPEN_METEO_AIR_QUALITY_URL, {
				params: { latitude, longitude, timezone: "auto", forecast_days: 3, hourly: "us_aqi" },
			})
			.catch(() => null);

		const [forecast, airQuality] = await Promise.all([forecastRequest, airQualityRequest]);
		return frameResponse(1, { forecast: forecast.data, airQuality: airQuality?.data ?? null });
	} catch (err) {
		console.log(err);
		return frameResponse(0, "Unable to load the forecast");
	}
};
