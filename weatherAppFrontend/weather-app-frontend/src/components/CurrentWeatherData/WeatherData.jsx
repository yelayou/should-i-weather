import { useState, useEffect } from "react";

// flat icons for the search bar and the error banner
import { TbAlertTriangle, TbSearch } from "react-icons/tb";

// Import the LoadingIndicator component to be used when weather data is being loaded
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator";

// Import the DisplayWeatherData component to be used when weather data is ready to be displayed
import DisplayWeatherData from "./DisplayWeatherData";

// Import the getWeatherDataApi function from the ApiUtil file
import { getWeatherDataApi } from "../../util/ApiUtil";

import { toast } from "react-hot-toast";

import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";

const WeatherData = ({ currentUser }) => {
  // data: used to store weather data fetched from the API
  const [data, setData] = useState(null);
  // location: used to track the current location for which to fetch weather data
  const [location, setLocation] = useState("toronto");
  // inputValue: used to track the value of the user's search input
  const [inputValue, setInputValue] = useState("");
  // animate: used to trigger animation effects when data is updated
  const [animate, setAnimate] = useState(false);
  // loading: used to track whether or not a weather data fetch is currently in progress
  const [loading, setLoading] = useState(false);
  // errorMsg: used to store any error message returned from the API
  const [errorMsg, setErrorMsg] = useState("");
  // tokenExpired: used to track whether or not the user's authentication token has expired
  const [tokenExpired, setTokenExpired] = useState(false);
  // the default weather (Toronto) is not saved to the database
  const [save, setSave] = useState(false);

  const handleInput = (e) => {
    setInputValue(e.target.value);
  };

  const handleSubmit = (e) => {
    // prevent the form from reloading the page
    e.preventDefault();

    // if input value is empty, shake the search bar for 500 ms
    if (inputValue.trim() === "") {
      toast("Please enter a city name");
      setAnimate(true);
      setTimeout(() => {
        setAnimate(false);
      }, 500);
      return;
    }

    // set location and save the weather record when the user searches for a city
    setLocation(inputValue.trim());
    setSave(true);

    // clear input
    setInputValue("");
  };

  // fetch the data whenever the location changes
  useEffect(() => {
    // set loading to true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    getWeatherDataApi(currentUser.token, location, save)
      .then((res) => {
        // set the data after 100 ms
        setTimeout(() => {
          setData(res.data);
          // set loading to false
          setLoading(false);
        }, 100);
      })
      .catch((err) => {
        setLoading(false);
        setErrorMsg(
          err.response?.data?.message || "Unable to fetch weather data",
        );
        console.log(err);
        if (err.response?.data?.httpStatusCode === 401) {
          setTokenExpired(true);
        }
      });
    // only refetch when the location changes; token and save are read at that moment
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  // clear the error message after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setErrorMsg("");
    }, 3000);
    // clear timer
    return () => clearTimeout(timer);
  }, [errorMsg]);

  // if the session token has expired, show the token expiration page
  if (tokenExpired) {
    return <TokenExpirationPage />;
  }

  // if data is not loaded yet, show the loading icon
  if (!data) {
    return (
      <div className="w-full flex-1 flex flex-col justify-center items-center">
        <div>
          <LoadingIndicator />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col items-center px-4 py-8">
      <div className="w-full max-w-[720px]">
        {/* role="alert" makes screen readers announce the error */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-800"
          >
            <TbAlertTriangle className="shrink-0 text-xl" aria-hidden="true" />
            <span className="first-letter:uppercase">{errorMsg}</span>
          </div>
        )}
        {/* search */}
        <form
          onSubmit={handleSubmit}
          role="search"
          className={`${
            animate ? "animate-shake" : "animate-none"
          } mb-6 flex items-center gap-2 rounded-2xl border border-lilac bg-white p-2 shadow-sm focus-within:border-grape focus-within:ring-2 focus-within:ring-orchid/40`}
        >
          <label htmlFor="city-search" className="sr-only">
            Search weather by city
          </label>
          <TbSearch className="ml-3 shrink-0 text-xl text-muted" aria-hidden="true" />
          <input
            id="city-search"
            onChange={handleInput}
            value={inputValue}
            className="h-11 flex-1 bg-transparent text-ink placeholder:text-muted focus:outline-none"
            type="text"
            placeholder="Search by city, e.g. Paris"
            autoComplete="off"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
        {/* card */}
        <div className="weather-card min-h-[400px] overflow-hidden">
          {loading ? (
            <div className="flex min-h-[400px] items-center justify-center">
              <LoadingIndicator />
            </div>
          ) : (
            <DisplayWeatherData apiResponse={data} currentUser={currentUser} />
          )}
        </div>
      </div>
    </div>
  );
};

export default WeatherData;
