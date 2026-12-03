import { useEffect, useState } from "react";
import { HiSparkles } from "react-icons/hi2";
import { ImSpinner8 } from "react-icons/im";
import { TbRefresh } from "react-icons/tb";
import { getWeatherSummary } from "../../common/summaryPrompt";

// seconds the Regenerate button stays disabled after a successful call
const REGENERATE_COOLDOWN = 12;

// "Weather Summary": asks the AI for a plain-language summary of the
// weather record shown on the card. Rendered inside the Overlay.
const WeatherSummary = ({ city, weather }) => {
	const [summary, setSummary] = useState(null);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(true);
	const [cooldown, setCooldown] = useState(0);
	const cityLabel = `${city.name}, ${city.country.countryCode}`;

	useEffect(() => {
		getWeatherSummary({
			weather,
			city: cityLabel,
		}).then((res) => {
			if (res.status === 1) {
				setSummary(res.payLoad);
			} else {
				setError(res.payLoad);
			}
			setLoading(false);
		});
	}, [cityLabel, weather]);

	// ticks the regenerate cooldown down once per second
	useEffect(() => {
		if (cooldown <= 0) return;
		const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
		return () => clearTimeout(timer);
	}, [cooldown]);

	const regenerate = async () => {
		setLoading(true);
		setError("");
		const res = await getWeatherSummary({
			weather,
			city: cityLabel,
			force: true,
		});
		if (res.status === 1) {
			setSummary(res.payLoad);
			setCooldown(REGENERATE_COOLDOWN);
		} else {
			setError(res.payLoad);
		}
		setLoading(false);
	};

	return (
		<div className="flex flex-col gap-4">
			{loading && (
				<div className="flex items-center gap-2 text-sm text-gray-500">
					<HiSparkles className="text-lg text-purple-700" />
					Summarizing the weather…
					<ImSpinner8 className="animate-spin text-purple-700" />
				</div>
			)}

			{summary && <p className="leading-relaxed text-gray-900">{summary}</p>}

			{summary && (
				<div className="flex justify-end">
					<button
						type="button"
						onClick={regenerate}
						disabled={loading || cooldown > 0}
						className="flex items-center gap-1 rounded-md px-3 py-1 text-sm text-purple-700 hover:bg-purple-50 disabled:opacity-50"
					>
						<TbRefresh />
						{cooldown > 0 ? `Regenerate (${cooldown}s)` : "Regenerate"}
					</button>
				</div>
			)}

			{error && <p className="text-sm text-red-600 break-words">{error}</p>}
		</div>
	);
};

export default WeatherSummary;
