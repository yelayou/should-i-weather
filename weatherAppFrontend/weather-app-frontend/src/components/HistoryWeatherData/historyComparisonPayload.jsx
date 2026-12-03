const measurements = [
	["temp", "°C"],
	["feelsLike", "°C"],
	["humidity", "%"],
	["windSpeed", "m/s"],
	["cloudsAll", "%"],
	["pressure", "hPa"],
];

const nonblankString = (value) =>
	typeof value === "string" && value.trim() ? value.trim() : undefined;

const finiteNumber = (value) => {
	if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) {
		return undefined;
	}
	const number = Number(value);
	return Number.isFinite(number) ? number : undefined;
};

export const buildHistoryComparisonPayload = (records) =>
	Array.from(records, (record) => {
		const snapshot = {};
		const city = nonblankString(record?.city?.name);
		const country = nonblankString(record?.city?.country?.countryCode);
		const timestamp = nonblankString(record?.updatedOn);
		const description = nonblankString(record?.description);

		if (city !== undefined) snapshot.city = city;
		if (country !== undefined) snapshot.country = country;
		if (timestamp !== undefined) snapshot.timestamp = timestamp;
		if (description !== undefined) snapshot.description = description;
		for (const [field, unit] of measurements) {
			const value = finiteNumber(record?.[field]);
			if (value !== undefined) snapshot[field] = { value, unit };
		}
		return snapshot;
	});

export const validateHistoryComparisonSelection = (records) => {
	if (!Array.isArray(records) || records.length < 2) {
		return "Select at least two snapshots to compare.";
	}
	const payload = buildHistoryComparisonPayload(records);
	if (payload.some((snapshot) =>
		!snapshot.description && !measurements.some(([field]) => snapshot[field] !== undefined)
	)) {
		return "Every selected snapshot must contain a valid weather measurement or description.";
	}
	return null;
};