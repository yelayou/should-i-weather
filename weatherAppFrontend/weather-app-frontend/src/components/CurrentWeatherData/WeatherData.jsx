import { useState, useEffect } from "react";

// Import the IoMdSearch icon from the react-icons/io library to be used in search bar
import { IoMdSearch } from "react-icons/io";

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
      <div className="w-full h-screen bg-no-repeat bg-cover bg-center flex flex-col justify-center items-center">
        <div>
          <LoadingIndicator />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-no-repeat bg-cover bg-center flex flex-col items-center justify-center px-4 lg:px-0">
      {errorMsg && (
        <div className="w-full max-w-[90vw] lg:max-w-[450px] bg-purple-800 text-white absolute z-50 top-2 lg:top-30 p-3 capitalize rounded-md shadow-lg">
          {errorMsg}
        </div>
      )}
      {/* form */}
      <form
        onSubmit={handleSubmit}
        className={`${
          animate ? "animate-shake" : "animate-none"
        } h-16 bg-black/30 w-full max-w-[700px] rounded-full backdrop-blur-[32px] mb-10`}
      >
        <div className="h-full relative flex items-center justify-between p-2">
          <input
            onChange={handleInput}
            value={inputValue}
            className="flex-1 bg-transparent outline-none placeholder:text-white text-white text-[15px] font-light pl-6 h-full"
            type="text"
            placeholder="Search by city"
          />
          <button
            type="submit"
            className="bg-purple-700 hover:bg-purple-600 focus:bg-purple-600 w-20 h-12 rounded-full flex justify-center items-center transition"
          >
            <IoMdSearch className="text-2xl text-white" />
          </button>
        </div>
      </form>
      {/* card */}
      <div className="w-full max-w-[700px] bg-black/20 min-h-[584px] text-purple-900 backdrop-blur-[80px] rounded-[32px] py-12 px-3">
        {loading ? (
          <div className="w-full h-full flex justify-center items-center">
            <LoadingIndicator />
          </div>
        ) : (
          <div>
            <DisplayWeatherData apiResponse={data} currentUser={currentUser} />
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherData;
