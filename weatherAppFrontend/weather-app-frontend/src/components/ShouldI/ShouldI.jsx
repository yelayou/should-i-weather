import { useEffect, useState } from "react";
import { getForecastApi } from "../../util/ApiUtil";
import { askShouldI } from "../../common/shouldIPrompt";

const EXAMPLES = [
	"Can I bike to work at 5pm?",
	"Should I bring an umbrella today?",
	"Is tomorrow good for a picnic?",
	"Should I wash my car?",
];

// badge + colours for each verdict
const VERDICTS = {
	yes: { icon: "✅", label: "Yes", className: "bg-green-100 text-green-800" },
	no: { icon: "❌", label: "No", className: "bg-red-100 text-red-800" },
	maybe: { icon: "🤔", label: "Maybe", className: "bg-yellow-100 text-yellow-800" },
	unknown: { icon: "❓", label: "Not sure", className: "bg-gray-100 text-gray-700" },
};

// "Should I…?": the user asks about an activity, the AI answers from the
// city's 48h hourly + 7-day forecast. Rendered inside the Overlay.
const ShouldI = ({ city }) => {
	const [question, setQuestion] = useState("");
	// forecast: { forecast, airQuality } from Open-Meteo, loaded once when opened
	const [forecastData, setForecastData] = useState(null);
	const [answer, setAnswer] = useState(null);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		getForecastApi(city.latitude, city.longitude).then((res) => {
			if (res.status === 1) {
				setForecastData(res.payLoad);
			} else {
				setError(res.payLoad);
			}
		});
	}, [city.latitude, city.longitude]);

	const ask = async (text) => {
		const trimmed = text.trim();
		if (!trimmed || !forecastData || loading) return;
		setQuestion(trimmed);
		setLoading(true);
		setError("");
		setAnswer(null);

		const res = await askShouldI({
			forecastData,
			city: `${city.name}, ${city.country.countryCode}`,
			question: trimmed,
		});
		if (res.status === 1) {
			setAnswer(res.payLoad);
		} else {
			setError(res.payLoad);
		}
		setLoading(false);
	};

	const onSubmit = (e) => {
		e.preventDefault();
		ask(question);
	};

	const verdict = answer ? VERDICTS[answer.verdict] : null;

	return (
		<div className="flex flex-col gap-4">
			<form onSubmit={onSubmit} className="flex gap-2">
				<input
					type="text"
					value={question}
					onChange={(e) => setQuestion(e.target.value)}
					placeholder="e.g. Should I go for a run tonight?"
					maxLength={200}
					className="flex-1 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
				/>
				<button
					type="submit"
					disabled={!forecastData || loading || !question.trim()}
					className="rounded-md bg-purple-700 px-4 py-2 text-white hover:bg-purple-600 disabled:opacity-50"
				>
					{loading ? "Thinking…" : "Ask"}
				</button>
			</form>

			{/* example questions */}
			<div className="flex flex-wrap gap-2">
				{EXAMPLES.map((example) => (
					<button
						key={example}
						type="button"
						onClick={() => ask(example)}
						disabled={!forecastData || loading}
						className="rounded-full bg-purple-100 px-3 py-1 text-sm text-purple-800 hover:bg-purple-200 disabled:opacity-50"
					>
						{example}
					</button>
				))}
			</div>

			{!forecastData && !error && (
				<p className="text-sm text-gray-500">Loading the forecast…</p>
			)}

			{error && <p className="text-sm text-red-600">{error}</p>}

			{/* answer card */}
			{answer && (
				<div className="rounded-2xl border border-gray-200 p-4">
					<div className="flex items-center gap-3">
						<span
							className={`rounded-full px-3 py-1 text-sm font-semibold ${verdict.className}`}
						>
							{verdict.icon} {verdict.label}
						</span>
						<span className="text-xs text-gray-500 capitalize">
							{answer.confidence} confidence
						</span>
					</div>
					<p className="mt-3 text-lg font-semibold text-gray-900">
						{answer.headline}
					</p>
					{answer.reason && <p className="mt-1">{answer.reason}</p>}
					{answer.better_time && (
						<p className="mt-3 text-sm">
							<span className="font-semibold">🕒 Better time: </span>
							{answer.better_time}
						</p>
					)}
					{answer.tip && (
						<p className="mt-1 text-sm">
							<span className="font-semibold">💡 Tip: </span>
							{answer.tip}
						</p>
					)}
				</div>
			)}
		</div>
	);
};

export default ShouldI;
