import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import { AiOutlineClose } from "react-icons/ai";
import { HiSparkles } from "react-icons/hi2";
import { askOpenAiApi } from "../../util/ApiUtil";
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

const HistoryComparison = ({ snapshots }) => {
	const [selectedIds, setSelectedIds] = useState([]);
	const [error, setError] = useState("");
	const [result, setResult] = useState("");
	const [loading, setLoading] = useState(false);
	const generation = useRef(0);
	const pending = useRef(false);
	const dialogRef = useRef(null);
	const history = Array.isArray(snapshots) ? snapshots : [];
	const selectedSnapshots = buildHistoryComparisonPayload(history.filter((record) => selectedIds.includes(record?.weatherId)));

	useEffect(() => {
		// Reset the controls when the history collection is replaced.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setSelectedIds([]);
		setError("");
		setResult("");
		setLoading(false);
		return () => {
			generation.current += 1;
			pending.current = false;
		};
	}, [snapshots]);

	const toggleSelection = (id) => {
		generation.current += 1;
		pending.current = false;
		setLoading(false);
		setError("");
		setResult("");
		setSelectedIds((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
	};

	const closeDialog = () => {
		generation.current += 1;
		pending.current = false;
		setLoading(false);
		setError("");
		setResult("");
		dialogRef.current?.close();
	};

	const compare = async () => {
		if (pending.current) return;
		setResult("");
		if (!history.length) {
			setError("No weather history is available to compare.");
			return;
		}
		const selected = history.filter((record) => selectedIds.includes(record?.weatherId));
		const validationError = validateHistoryComparisonSelection(selected);
		if (validationError) {
			setError(validationError);
			return;
		}
		setError("");
		pending.current = true;
		setLoading(true);
		const current = ++generation.current;
		try {
			const response = await askOpenAiApi(JSON.stringify(buildHistoryComparisonPayload(selected)), instruction);
			if (current !== generation.current) return;
			if (response?.status === 1 && typeof response.payLoad === "string" && response.payLoad.trim()) {
				setResult(response.payLoad);
			} else {
				setError(serviceMessage(response?.code));
			}
		} catch {
			if (current === generation.current) setError(serviceMessage());
		} finally {
			if (current === generation.current) {
				pending.current = false;
				setLoading(false);
			}
		}
	};

	return (
		<section aria-label="Compare weather history" className="flex justify-center px-4 pt-8">
			<button type="button" onClick={() => dialogRef.current?.showModal()} className="inline-flex items-center gap-2 rounded-md bg-purple-700 px-5 py-3 font-semibold text-white shadow-lg transition hover:bg-purple-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700">
				<HiSparkles aria-hidden="true" className="text-xl" />
				Compare weather data
			</button>
			{createPortal(
				<dialog ref={dialogRef} aria-labelledby="history-comparison-title" onCancel={(event) => { event.preventDefault(); closeDialog(); }} className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-[min(42rem,calc(100vw-2rem))] overflow-auto rounded-3xl bg-white p-0 text-gray-800 shadow-2xl backdrop:bg-black/60 lg:w-max lg:min-w-[min(42rem,90vw)] lg:max-w-[90vw] lg:resize-x">
					<div className="p-6 sm:p-8">
						<div className="flex items-start justify-between gap-4">
							<div>
								<h2 id="history-comparison-title" className="flex items-center gap-2 text-2xl font-bold text-purple-800"><HiSparkles aria-hidden="true" /> Compare weather data</h2>
								<p className="mt-2 text-sm text-gray-600">Select at least two snapshots to compare</p>
							</div>
							<button type="button" onClick={closeDialog} aria-label="Close comparison" className="rounded-md p-1 text-2xl text-gray-500 hover:text-purple-800 focus-visible:outline-2 focus-visible:outline-purple-700"><AiOutlineClose aria-hidden="true" /></button>
						</div>
						<fieldset className="mt-6">
							<legend className="font-semibold text-gray-800">Your saved snapshots</legend>
							<div className="mt-3 grid max-h-64 gap-3 overflow-y-auto sm:grid-cols-2">
								{history.map((snapshot) => (
									<label key={snapshot.weatherId} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${selectedIds.includes(snapshot.weatherId) ? "border-purple-600 bg-purple-50" : "border-gray-200 bg-gray-50 hover:border-purple-300"}`}>
										<input type="checkbox" checked={selectedIds.includes(snapshot.weatherId)} onChange={() => toggleSelection(snapshot.weatherId)} className="mt-1 h-4 w-4 accent-purple-700" />
										<span><span className="block font-semibold">{labelPart(snapshot.city?.name, "Unknown city")}</span><span className="block text-sm text-gray-600">{labelPart(snapshot.updatedOn, "Unknown time")}</span></span>
									</label>
								))}
							</div>
						</fieldset>
						<button type="button" onClick={compare} disabled={loading} className="mt-6 inline-flex items-center gap-2 rounded-md bg-purple-700 px-5 py-2.5 font-semibold text-white transition hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"><HiSparkles aria-hidden="true" />Compare snapshots</button>
						{loading && <p role="status" className="mt-4 text-purple-800">Comparing snapshots…</p>}
						{error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
						{result && <div className="mt-6 rounded-xl border border-purple-200 bg-purple-50 p-5"><h3 className="font-bold text-purple-900">Historical snapshot comparison — not a forecast</h3><p className="mt-1 text-sm text-gray-600">Informational only; not a safety warning.</p>
							<div className="mt-4 max-w-full overflow-x-auto rounded-lg border border-purple-200 bg-white" role="region" aria-label="Weather comparison table" tabIndex={0}>
								<table className="w-full min-w-max border-collapse text-left text-sm">
									<caption className="sr-only">Selected historical weather observations</caption>
									<thead><tr className="bg-purple-100"><th scope="col" className="p-3">Measurement</th>{selectedSnapshots.map((snapshot, index) => <th scope="col" key={index} className="min-w-36 p-3"><span className="block">{snapshot.city || "Unknown city"}{snapshot.country ? `, ${snapshot.country}` : ""}</span><span className="block font-normal">{snapshot.timestamp || "Unknown time"}</span></th>)}</tr></thead>
									<tbody>{comparisonFields.map(([field, label]) => <tr key={field} className="border-t border-purple-100"><th scope="row" className="p-3 font-semibold">{label}</th>{selectedSnapshots.map((snapshot, index) => <td key={index} className="p-3">{snapshot[field] === undefined ? "Not available" : field === "description" ? snapshot[field] : `${snapshot[field].value} ${snapshot[field].unit}`}</td>)}</tr>)}</tbody>
								</table>
							</div>
							<h4 className="mt-5 font-semibold text-purple-900">Insights</h4><div className="mt-2 max-w-2xl space-y-3 break-words leading-relaxed text-gray-800 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_h3]:font-semibold [&_h4]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_li]:my-1 [&_a]:text-purple-700 [&_a]:underline"><ReactMarkdown skipHtml>{result}</ReactMarkdown></div></div>}
					</div>
				</dialog>, document.body,
			)}
		</section>
	);
};

export default HistoryComparison;