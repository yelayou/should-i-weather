import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getHistoryWeatherDataApi } from "../../util/ApiUtil";
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator";
import DisplayWeatherData from "../CurrentWeatherData/DisplayWeatherData";
import NoHistoryWeatherPresent from "./NoHistoryWeatherPresent";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";

const HistoryWeatherData = ({ currentUser }) => {
	const [results, setResults] = useState([]);
	const [tokenExpired, setTokenExpired] = useState(false);
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);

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

	if (tokenExpired || data === false || data === null) {
		return <NoHistoryWeatherPresent />;
	}

	if (loading) {
		return <LoadingIndicator />;
	}

	if (tokenExpired || data === false || data === null) {
		return <NoHistoryWeatherPresent />;
	}

	return (
		<div className="flex flex-wrap items-stretch justify-center gap-8 p-8">
			{results.map((weather) => (
				<div
					key={weather.weatherId}
					className="p-6 bg-white/60 rounded-3xl shadow-xl"
				>
					<DisplayWeatherData apiResponse={weather} />
				</div>
			))}
		</div>
	);
};

export default HistoryWeatherData;
