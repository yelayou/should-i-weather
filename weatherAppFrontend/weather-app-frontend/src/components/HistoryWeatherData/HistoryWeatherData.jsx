import NoHistoryWeatherPresent from "./NoHistoryWeatherPresent";
import TokenExpirationPage from "./TokenExpirationPage";

const HistoryWeatherData = () => {
	if(tokenExpired){
		return <TokenExpirationPage />;
	}
	return <NoHistoryWeatherPresent />;
};

export default HistoryWeatherData;
