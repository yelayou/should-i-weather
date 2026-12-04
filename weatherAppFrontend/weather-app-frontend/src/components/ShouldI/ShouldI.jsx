import { useEffect, useId, useState } from "react";
import {
	TbAlertTriangle,
	TbCircleCheck,
	TbCircleX,
	TbClockHour4,
	TbHelpCircle,
	TbBulb,
	TbLoader2,
	TbMoodConfuzed,
	TbSparkles,
} from "react-icons/tb";
import { getForecastApi } from "../../util/ApiUtil";
import { askShouldI } from "../../common/shouldIPrompt";

const EXAMPLES = [
	"Can I bike to work at 5pm?",
	"Should I bring an umbrella today?",
	"Is tomorrow good for a picnic?",
	"Should I wash my car?",
];

// badge for each verdict: colour + icon + word, so it never relies on colour alone
const VERDICTS = {
	yes: { icon: TbCircleCheck, label: "Yes", className: "bg-green-100 text-green-800" },
	no: { icon: TbCircleX, label: "No", className: "bg-red-100 text-red-800" },
	maybe: { icon: TbMoodConfuzed, label: "Maybe", className: "bg-amber-100 text-amber-900" },
	unknown: { icon: TbHelpCircle, label: "Not sure", className: "bg-lilac text-ink" },
};

// "Should I…?": the user asks about an activity, the AI answers from the
// city's 48h hourly + 7-day forecast. Rendered inside the Overlay.
const ShouldI = ({ city }) => {
	const inputId = useId();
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
	const VerdictIcon = verdict?.icon;

	return (
		<div className="flex flex-col gap-4">
			<p className="text-muted">
				Ask about any plan in the next 7 days and get an answer based on the forecast.
			</p>
			<form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
				<label htmlFor={inputId} className="sr-only">
					Your question
				</label>
				<input
					id={inputId}
					type="text"
					value={question}
					onChange={(e) => setQuestion(e.target.value)}
					placeholder="e.g. Should I go for a run tonight?"
					maxLength={200}
					className="form-input flex-1"
				/>
				<button
					type="submit"
					disabled={!forecastData || loading || !question.trim()}
					className="btn-primary"
				>
					{loading ? (
						<TbLoader2 aria-hidden="true" className="animate-spin text-lg" />
					) : (
						<TbSparkles aria-hidden="true" className="text-lg" />
					)}
					{loading ? "Thinking…" : "Ask"}
				</button>
			</form>

			{/* example questions */}
			<div>
				<p className="mb-2 text-sm font-semibold text-muted">Try one of these</p>
				<div className="flex flex-wrap gap-2">
					{EXAMPLES.map((example) => (
						<button
							key={example}
							type="button"
							onClick={() => ask(example)}
							disabled={!forecastData || loading}
							className="chip"
						>
							{example}
						</button>
					))}
				</div>
			</div>

			{/* everything below is announced by screen readers as it changes */}
			<div aria-live="polite" className="flex flex-col gap-4">
				{!forecastData && !error && (
					<p className="flex items-center gap-2 text-sm text-muted">
						<TbLoader2 aria-hidden="true" className="animate-spin" />
						Loading the forecast…
					</p>
				)}

				{error && (
					<p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
						<TbAlertTriangle aria-hidden="true" className="shrink-0 text-lg" />
						{error}
					</p>
				)}

				{/* answer card */}
				{answer && (
					<div className="rounded-2xl border border-lilac bg-mist p-5">
						<div className="flex flex-wrap items-center gap-3">
							<span
								className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${verdict.className}`}
							>
								<VerdictIcon aria-hidden="true" className="text-lg" />
								{verdict.label}
							</span>
							<span className="text-xs font-semibold uppercase tracking-wide text-muted">
								{answer.confidence} confidence
							</span>
						</div>
						<p className="mt-3 text-lg font-bold text-ink">{answer.headline}</p>
						{answer.reason && <p className="mt-1 text-ink">{answer.reason}</p>}
						{(answer.better_time || answer.tip) && (
							<dl className="mt-4 flex flex-col gap-2 border-t border-lilac pt-4 text-sm">
								{answer.better_time && (
									<div className="flex gap-2">
										<TbClockHour4 aria-hidden="true" className="mt-0.5 shrink-0 text-lg text-grape" />
										<div>
											<dt className="inline font-semibold">Better time: </dt>
											<dd className="inline">{answer.better_time}</dd>
										</div>
									</div>
								)}
								{answer.tip && (
									<div className="flex gap-2">
										<TbBulb aria-hidden="true" className="mt-0.5 shrink-0 text-lg text-grape" />
										<div>
											<dt className="inline font-semibold">Tip: </dt>
											<dd className="inline">{answer.tip}</dd>
										</div>
									</div>
								)}
							</dl>
						)}
					</div>
				)}
			</div>
		</div>
	);
};

export default ShouldI;
