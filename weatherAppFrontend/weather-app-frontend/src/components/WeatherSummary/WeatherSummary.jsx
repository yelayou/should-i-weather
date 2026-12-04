import { useEffect, useState } from "react";
import { TbAlertTriangle, TbLoader2, TbRefresh } from "react-icons/tb";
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
		// announced by screen readers as the summary arrives or changes
		<div aria-live="polite" className="flex flex-col gap-4">
			{loading && (
				<p className="flex items-center gap-2 text-sm text-muted">
					<TbLoader2 aria-hidden="true" className="animate-spin text-lg text-grape" />
					Summarizing the weather…
				</p>
			)}

			{summary && (
				<p className="rounded-2xl border border-lilac bg-mist p-5 leading-relaxed text-ink">
					{summary}
				</p>
			)}

			{error && (
				<p className="flex items-center gap-2 break-words rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
					<TbAlertTriangle aria-hidden="true" className="shrink-0 text-lg" />
					{error}
				</p>
			)}

			{summary && (
				<div className="flex justify-end">
					<button
						type="button"
						onClick={regenerate}
						disabled={loading || cooldown > 0}
						className="btn-secondary px-4 py-2 text-sm"
					>
						<TbRefresh aria-hidden="true" className={`text-lg ${loading ? "animate-spin" : ""}`} />
						{cooldown > 0 ? `Regenerate (${cooldown}s)` : "Regenerate"}
					</button>
				</div>
			)}
		</div>
	);
};

export default WeatherSummary;
