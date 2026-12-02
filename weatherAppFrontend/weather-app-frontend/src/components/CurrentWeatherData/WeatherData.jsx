import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
const WeatherData = ({ tokenExpired = false }) => {
  if(tokenExpired){
    return <TokenExpirationPage />;
  }
  return <div>Live Weather Data</div>;
};

export default WeatherData;
