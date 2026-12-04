import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { getHistoryWeatherDataApi } from "../../util/ApiUtil";
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator";
import DisplayWeatherData from "../CurrentWeatherData/DisplayWeatherData";
import NoHistoryWeatherPresent from "./NoHistoryWeatherPresent";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import HistoryComparison from "./HistoryComparison";

const HistoryWeatherData = ({ currentUser }) => {
	const [results, setResults] = useState([]);
	const [tokenExpired, setTokenExpired] = useState(false);
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);
	// carousel: index of the card currently shown
	const [current, setCurrent] = useState(0);

	const getMyResults = async () => {
		setLoading(true);

		const apiResponse = await getHistoryWeatherDataApi(currentUser.token);

		if (Array.isArray(apiResponse) && apiResponse.length > 0) {
			setResults(apiResponse);
			setData(true);
		} else if (Array.isArray(apiResponse)) {
			setData(false);
		} else if (apiResponse?.response?.status === 401) {
			setTokenExpired(true);
			toast("Your session has expired. Please log in again.");
		} else {
			toast(
				apiResponse?.response?.data?.message ||
					"Failed to load history weather data",
			);
		}

		setLoading(false);
	};

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		getMyResults();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (tokenExpired) {
		return <TokenExpirationPage />;
	}

	if (loading) {
		return <LoadingIndicator />;
	}

	if (data === false || data === null) {
		return <NoHistoryWeatherPresent />;
	}

	const total = results.length;
	// wrap around at both ends
	const goTo = (index) => setCurrent((index + total) % total);
	const previous = () => goTo(current - 1);
	const next = () => goTo(current + 1);

	// left/right arrow keys switch cards, but not while typing in a field or
	// inside a dialog (the "Should I...?" overlay's events bubble up through the portal)
	const onKeyDown = (e) => {
		if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
		if (e.target.closest('[role="dialog"], dialog')) return;
		if (e.key === "ArrowLeft") previous();
		if (e.key === "ArrowRight") next();
	};

	const arrowClass =
		"btn-icon hidden border border-lilac bg-white text-2xl shadow-sm sm:inline-flex disabled:invisible";

	return (
		<section
			aria-roledescription="carousel"
			aria-label="Your weather history"
			className="flex w-full flex-col items-center gap-5 rounded-3xl px-4 py-8"
			tabIndex={0}
			onKeyDown={onKeyDown}
		>
			{/* page heading; the Compare action sits beside it (below it on small screens) */}
			<div className="flex w-full max-w-[720px] flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<h1 className="text-2xl font-bold text-ink sm:text-3xl">Weather history</h1>
					<p className="mt-1 text-muted">
						Cities you searched for. Use the arrows or your arrow keys to browse.
					</p>
				</div>
				<HistoryComparison snapshots={results} />
			</div>

			<div className="flex w-full max-w-[860px] items-center gap-3">
				<button
					type="button"
					onClick={previous}
					disabled={total < 2}
					aria-label="Previous weather card"
					className={arrowClass}
				>
					<TbChevronLeft aria-hidden="true" />
				</button>

				{/* viewport: shows one card; the track slides left/right */}
				<div className="min-w-0 flex-1 overflow-hidden">
					<div
						className="flex transition-transform duration-500 ease-in-out"
						style={{ transform: `translateX(-${current * 100}%)` }}
					>
						{results.map((weather, index) => (
							<div
								key={weather.weatherId}
								role="group"
								aria-roledescription="slide"
								aria-label={`${index + 1} of ${total}`}
								className="w-full shrink-0 px-1"
								// hidden cards can't be tabbed into or clicked
								inert={index !== current}
								aria-hidden={index !== current}
							>
								<div className="weather-card overflow-hidden">
									<DisplayWeatherData apiResponse={weather} />
								</div>
							</div>
						))}
					</div>
				</div>

				<button
					type="button"
					onClick={next}
					disabled={total < 2}
					aria-label="Next weather card"
					className={arrowClass}
				>
					<TbChevronRight aria-hidden="true" />
				</button>
			</div>

			{/* position: prev/next (mobile), dots, and "3 of 10" */}
			{total > 1 && (
				<div className="flex flex-col items-center gap-3">
					<div className="flex items-center gap-3">
						<button type="button" onClick={previous} aria-label="Previous weather card" className="btn-icon border border-lilac bg-white sm:hidden">
							<TbChevronLeft aria-hidden="true" />
						</button>
						<div className="flex flex-wrap justify-center gap-1">
							{results.map((weather, index) => (
								// 24px hit area around a small dot (WCAG 2.5.8 target size)
								<button
									key={weather.weatherId}
									type="button"
									onClick={() => goTo(index)}
									aria-label={`Show weather card ${index + 1}`}
									aria-current={index === current ? "true" : undefined}
									className="flex h-6 min-w-6 items-center justify-center rounded-full"
								>
									<span
										className={`block h-2.5 rounded-full transition-all ${
											index === current ? "w-7 bg-grape" : "w-2.5 bg-lilac hover:bg-orchid"
										}`}
									/>
								</button>
							))}
						</div>
						<button type="button" onClick={next} aria-label="Next weather card" className="btn-icon border border-lilac bg-white sm:hidden">
							<TbChevronRight aria-hidden="true" />
						</button>
					</div>
					<p aria-live="polite" className="text-sm font-semibold text-muted">
						{current + 1} of {total}
					</p>
				</div>
			)}
		</section>
	);
};

export default HistoryWeatherData;
