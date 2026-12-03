import { useEffect, useRef, useState } from "react";
import { askOpenAiApi } from "../../util/ApiUtil";
import { buildHistoryComparisonPayload, validateHistoryComparisonSelection } from "./historyComparisonPayload";

const instruction = "Compare only these historical weather observations. Describe differences and similarities using the supplied units; do not forecast or issue safety warnings. State when data is missing.";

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
	const history = Array.isArray(snapshots) ? snapshots : [];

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
		<section aria-label="Compare weather history">
			<p>Select at least two snapshots to compare. OpenAI usage may incur charges.</p>
			{history.map((snapshot) => (
				<label key={snapshot.weatherId}>
					<input type="checkbox" checked={selectedIds.includes(snapshot.weatherId)} onChange={() => toggleSelection(snapshot.weatherId)} />
					{labelPart(snapshot.city?.name, "Unknown city")} — {labelPart(snapshot.updatedOn, "Unknown time")}
				</label>
			))}
			<button type="button" onClick={compare} disabled={loading}>Compare snapshots</button>
			{loading && <p role="status">Comparing snapshots…</p>}
			{error && <p role="alert">{error}</p>}
			{result && <div><h3>Historical snapshot comparison — not a forecast</h3><p>Informational only; not a safety warning.</p><p>{result}</p></div>}
		</section>
	);
};

export default HistoryComparison;