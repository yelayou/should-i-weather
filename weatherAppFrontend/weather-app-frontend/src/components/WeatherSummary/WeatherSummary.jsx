import { useEffect, useState } from "react";
import { HiSparkles } from "react-icons/hi2";
import { ImSpinner8 } from "react-icons/im";
import { getWeatherSummary } from "../../common/summaryPrompt";

// "AI Weather Summary": asks the AI for a plain-language summary of the
// weather record shown on the card. Rendered inside the Overlay.
const WeatherSummary = ({ city, weather }) => {
	const [summary, setSummary] = useState(null);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		getWeatherSummary({
			weather,
			city: `${city.name}, ${city.country.countryCode}`,
		}).then((res) => {
			if (res.status === 1) {
				setSummary(res.payLoad);
			} else {
				setError(res.payLoad);
			}
			setLoading(false);
		});
	}, [city.name, city.country.countryCode, weather]);

	return (
		<div className="flex flex-col gap-4">
			{loading && (
				<div className="flex items-center gap-2 text-sm text-gray-500">
					<HiSparkles className="text-lg text-purple-700" />
					Summarizing the weather…
					<ImSpinner8 className="animate-spin text-purple-700" />
				</div>
			)}

			{error && <p className="text-sm text-red-600 break-words">{error}</p>}

			{summary && <p className="leading-relaxed text-gray-900">{summary}</p>}
		</div>
	);
};

export default WeatherSummary;
