import { useContext, useEffect, useState } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Login from "../user/Login";
import ResetEmailLink from "../user/ResetEmailLink";
import ResetPassword from "../user/ResetPassword";
import Signup from "../user/SignUp";
import VerifyEmail from "../user/VerifyEmail";

import LoadingIndicator from "../components/LoadingIndicator/LoadingIndicator";
import WeatherData from "../components/CurrentWeatherData/WeatherData";
import HistoryWeatherData from "../components/HistoryWeatherData/HistoryWeatherData";
import WelcomePage from "../components/WelcomePage/WelcomePage";
import FavouriteCities from "../components/FavouriteCities/FavouriteCities";

import { AppContext } from "../Context/AppContext";
import Header from "../components/Header/Header";

const App = () => {
  const appContext = useContext(AppContext);
  const userData = appContext.getSession(); // getting the data from cookies

  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  // Copy the cookie into state so the app shows the LoadingIndicator while isAuthenticated is still being decided.
  useEffect(() => {
    if (userData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentUser(userData);
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, [userData]);

  if (isAuthenticated === null) return <LoadingIndicator />;

  if (isAuthenticated === false) {
    return (
      <Routes>
        <Route path="*" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/reset/:verificationToken" element={<ResetPassword />} />
        <Route path="/resetEmailLink" element={<ResetEmailLink />} />
        <Route path="/verify/:verificationCode" element={<VerifyEmail />} />
      </Routes>
    );
  } else {
    return (
      <Routes>
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route
          path="/"
          element={
            <Header>
              <WelcomePage currentUser={currentUser} />
            </Header>
          }
        />
        <Route
          path="/historyWeatherData"
          element={
            <Header>
              <HistoryWeatherData currentUser={currentUser} />
            </Header>
          }
        />
        <Route
          path="/currentWeatherData"
          element={
            <Header>
              <WeatherData currentUser={currentUser} />
            </Header>
          }
        />
        <Route
          path="/favouriteCities"
          element={
            <Header>
              <FavouriteCities currentUser={currentUser} />
            </Header>
          }
        />
      </Routes>
    );
  }
};

export default App;
