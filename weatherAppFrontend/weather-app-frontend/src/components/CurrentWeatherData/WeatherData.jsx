const WeatherData = () => {
  if(tokenExpired){
    return <TokenExpirationPage />;
  }
  return <div>Live Weather Data</div>;
};

export default WeatherData;
