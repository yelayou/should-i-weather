import { SERVER_TIME_ZONE } from "../common/constants";

// How far a time zone is ahead of UTC (in ms) at a given moment
const timeZoneOffsetMs = (utcMs, timeZone) => {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	}).formatToParts(new Date(utcMs));
	const get = (type) => Number(parts.find((p) => p.type === type).value);
	const wallClockAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
	return wallClockAsUtc - utcMs;
};

// Backend date ("2026-12-03 01:26:00", in SERVER_TIME_ZONE) -> real moment in ms.
// Also accepts epoch ms or an ISO string, in case the backend format changes.
export const parseServerDate = (value) => {
	if (typeof value === "number") return value;
	const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(value ?? "");
	if (!match) return new Date(value).getTime();

	const [, y, mo, d, h, mi, s] = match.map(Number);
	const wallClockAsUtc = Date.UTC(y, mo - 1, d, h, mi, s);
	// first guess, then correct once in case the guess crossed a daylight-saving change
	let utcMs = wallClockAsUtc - timeZoneOffsetMs(wallClockAsUtc, SERVER_TIME_ZONE);
	utcMs = wallClockAsUtc - timeZoneOffsetMs(utcMs, SERVER_TIME_ZONE);
	return utcMs;
};

// Formats a backend date as a clock time in the city's own time zone.
// offsetSeconds: the city's UTC offset from OpenWeather (City.timezone, e.g. "3600").
// Without an offset it falls back to the browser's time zone.
export const formatCityTime = (value, offsetSeconds) => {
	const utcMs = parseServerDate(value);
	const offset = Number(offsetSeconds);
	if (offsetSeconds == null || offsetSeconds === "" || Number.isNaN(offset)) {
		return new Date(utcMs).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
	}
	// shift to the city's wall clock, then print it as if it were UTC
	return new Date(utcMs + offset * 1000).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: "UTC",
	});
};
