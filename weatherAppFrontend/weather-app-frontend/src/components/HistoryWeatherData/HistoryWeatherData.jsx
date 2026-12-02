import NoHistoryWeatherPresent from "./NoHistoryWeatherPresent";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";

const HistoryWeatherData = ({ tokenExpired }) => {
	if (tokenExpired) {
		return <TokenExpirationPage />;
	}
	return <NoHistoryWeatherPresent />;
};

export default HistoryWeatherData;
