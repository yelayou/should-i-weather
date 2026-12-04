import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
	TbAlertTriangle,
	TbArrowLeft,
	TbArrowsLeftRight,
	TbInfoCircle,
	TbLoader2,
	TbSparkles,
} from "react-icons/tb";
import { askOpenAiApi } from "../../util/ApiUtil";
import Overlay from "../Overlay/Overlay";
import { buildHistoryComparisonPayload, validateHistoryComparisonSelection } from "./historyComparisonPayload";

const instruction = "Compare only these historical weather observations. Briefly highlight meaningful differences and similarities in the weather values, using the supplied units. Do not list the presence of fields, completeness of data, or matching dates as similarities. If there are no meaningful similarities, say so. Mention missing data only when it limits a comparison. Do not forecast or issue safety warnings. Do not create a table.";

const comparisonFields = [
	["description", "Conditions"],
	["temp", "Temperature"],
	["feelsLike", "Feels like"],
	["humidity", "Humidity"],
	["windSpeed", "Wind speed"],
	["cloudsAll", "Cloud cover"],
	["pressure", "Pressure"],
];

const serviceMessage = (code) => {
	if (code === "CONFIGURATION_ERROR" || code === "AUTH") {
		return "Check the AI service configuration and permissions. Restart Vite after local configuration changes, then retry.";
	}
	if (code === "RATE_LIMIT") return "The AI service is busy. Please wait and retry.";
	if (code === "NETWORK") return "Check your connection or proxy and retry.";
	return "Unable to complete the comparison. Please retry.";
};

const labelPart = (value, fallback) =>
	typeof value === "string" && value.trim() ? value.trim() : fallback;

// Markdown from the model, styled with the app's tokens (no typography plugin)
const markdownClass =
	"space-y-3 break-words leading-relaxed text-ink [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_h3]:font-semibold [&_h4]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_li]:my-1 [&_strong]:font-semibold [&_a]:font-semibold [&_a]:text-grape [&_a]:underline";

// "Compare weather data": a page-level button for the History page. It opens the
// shared Overlay with two steps: pick snapshots, then read the AI comparison.
// The panel only exists while the overlay is open, so closing it resets everything.
const HistoryComparison = ({ snapshots }) => {
	const [open, setOpen] = useState(false);
	const history = Array.isArray(snapshots) ? snapshots : [];

	// a comparison needs at least two snapshots
	if (history.length < 2) return null;

	return (
		<>
			<button type="button" onClick={() => setOpen(true)} className="btn-primary shrink-0">
				<TbArrowsLeftRight aria-hidden="true" className="text-lg" />
				Compare weather data
			</button>
			{open && (
				<Overlay title="Compare weather data" onClose={() => setOpen(false)} wide>
					<ComparisonPanel history={history} />
				</Overlay>
			)}
		</>
	);
};

const ComparisonPanel = ({ history }) => {
	const [selectedIds, setSelectedIds] = useState([]);
	// step: "select" (choose snapshots) or "result" (table + insights)
	const [step, setStep] = useState("select");
	const [error, setError] = useState("");
	const [result, setResult] = useState("");
	const [loading, setLoading] = useState(false);

	const selected = history.filter((record) => selectedIds.includes(record?.weatherId));
	const selectedSnapshots = buildHistoryComparisonPayload(selected);

	const toggleSelection = (id) => {
		setError("");
		setSelectedIds((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
	};

	const compare = async () => {
		if (loading) return;
		const validationError = validateHistoryComparisonSelection(selected);
		if (validationError) {
			setError(validationError);
			return;
		}
		setError("");
		setLoading(true);
		try {
			const response = await askOpenAiApi(JSON.stringify(selectedSnapshots), instruction);
			if (response?.status === 1 && typeof response.payLoad === "string" && response.payLoad.trim()) {
				setResult(response.payLoad);
				setStep("result");
			} else {
				setError(serviceMessage(response?.code));
			}
		} catch {
			setError(serviceMessage());
		} finally {
			setLoading(false);
		}
	};

	if (step === "result") {
		return (
			<div className="flex flex-col gap-5">
				<p className="flex items-start gap-2 rounded-xl bg-mist px-3 py-2 text-sm text-muted">
					<TbInfoCircle aria-hidden="true" className="mt-0.5 shrink-0 text-base text-grape" />
					A comparison of past readings, for information only. It isn't a forecast or a safety warning.
				</p>

				{/* measurements side by side: one column per snapshot */}
				<div className="max-w-full overflow-x-auto rounded-2xl border border-lilac" role="region" aria-label="Weather comparison table" tabIndex={0}>
					<table className="w-full min-w-max border-collapse text-left text-sm">
						<caption className="sr-only">Selected historical weather observations</caption>
						<thead>
							<tr className="bg-mist">
								<th scope="col" className="p-3 font-semibold text-muted">Measurement</th>
								{selectedSnapshots.map((snapshot, index) => (
									<th scope="col" key={index} className="min-w-36 p-3">
										<span className="block font-bold text-ink">
											{snapshot.city || "Unknown city"}{snapshot.country ? `, ${snapshot.country}` : ""}
										</span>
										<span className="block text-xs font-normal text-muted">{snapshot.timestamp || "Unknown time"}</span>
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{comparisonFields.map(([field, label]) => (
								<tr key={field} className="border-t border-lilac">
									<th scope="row" className="p-3 font-semibold text-ink">{label}</th>
									{selectedSnapshots.map((snapshot, index) => (
										<td key={index} className={`p-3 ${field === "description" ? "capitalize" : ""}`}>
											{snapshot[field] === undefined
												? <span className="text-muted">Not available</span>
												: field === "description" ? snapshot[field] : `${snapshot[field].value} ${snapshot[field].unit}`}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<section aria-labelledby="comparison-insights" className="rounded-2xl border border-lilac bg-mist p-5">
					<h3 id="comparison-insights" className="flex items-center gap-2 font-bold text-ink">
						<TbSparkles aria-hidden="true" className="text-lg text-grape" />
						Insights
					</h3>
					<div className={`mt-3 ${markdownClass}`}>
						<ReactMarkdown skipHtml>{result}</ReactMarkdown>
					</div>
				</section>

				<div>
					<button type="button" onClick={() => setStep("select")} className="btn-secondary">
						<TbArrowLeft aria-hidden="true" className="text-lg" />
						Change selection
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			<p className="text-muted">
				Pick two or more saved snapshots and the AI will point out what changed between them.
			</p>

			<fieldset disabled={loading}>
				<legend className="form-label">Your saved snapshots</legend>
				<div className="grid max-h-72 gap-2 overflow-y-auto p-1 sm:grid-cols-2">
					{history.map((snapshot) => (
						<label
							key={snapshot.weatherId}
							className="flex cursor-pointer items-start gap-3 rounded-2xl border border-lilac bg-white p-3 transition-colors hover:bg-mist has-[:checked]:border-grape has-[:checked]:bg-mist"
						>
							<input
								type="checkbox"
								checked={selectedIds.includes(snapshot.weatherId)}
								onChange={() => toggleSelection(snapshot.weatherId)}
								className="mt-1 h-4 w-4 shrink-0 accent-grape"
							/>
							<span className="min-w-0">
								<span className="block font-semibold text-ink">
									{labelPart(snapshot.city?.name, "Unknown city")}
									{snapshot.city?.country?.countryCode ? `, ${snapshot.city.country.countryCode}` : ""}
								</span>
								<span className="block text-sm text-muted">{labelPart(snapshot.updatedOn, "Unknown time")}</span>
								{Number.isFinite(snapshot.temp) && (
									<span className="block text-sm capitalize text-muted">
										{Math.round(snapshot.temp)}°C{snapshot.description ? ` · ${snapshot.description}` : ""}
									</span>
								)}
							</span>
						</label>
					))}
				</div>
			</fieldset>

			<div aria-live="polite">
				{error && (
					<p className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
						<TbAlertTriangle aria-hidden="true" className="shrink-0 text-lg" />
						{error}
					</p>
				)}
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 border-t border-lilac pt-4">
				<p className="text-sm font-semibold text-muted">
					{selectedIds.length} selected
				</p>
				<button type="button" onClick={compare} disabled={loading || selectedIds.length < 2} className="btn-primary">
					{loading ? (
						<TbLoader2 aria-hidden="true" className="animate-spin text-lg" />
					) : (
						<TbSparkles aria-hidden="true" className="text-lg" />
					)}
					{loading ? "Comparing…" : "Compare snapshots"}
				</button>
			</div>
		</div>
	);
};

export default HistoryComparison;
