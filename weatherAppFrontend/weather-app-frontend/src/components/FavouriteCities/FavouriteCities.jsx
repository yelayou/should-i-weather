import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getFavouriteCitiesApi } from "../../util/ApiUtil";
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator";
import TokenExpirationPage from "../TokenExpirationPage/TokenExpirationPage";
import NoFavouriteCityPresent from "./NoFavouriteCityPresent";
import DisplayFavouriteCity from "./DisplayFavouriteCity";

const FavouriteCities = ({ currentUser }) => {
  const [loading, setLoading] = useState(true);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [favouriteCities, setFavouriteCities] = useState([]);

  const loadFavouriteCities = async () => {
    setLoading(true);
    const apiResponse = await getFavouriteCitiesApi(currentUser.token);

    if (apiResponse.status === 1) {
      setFavouriteCities(apiResponse.payLoad.favouriteCities ?? []);
    } else if (apiResponse.tokenExpired) {
      setTokenExpired(true);
    } else {
      toast(apiResponse.payLoad);
    }

    setLoading(false);
  };

  // fetch the favourite cities when the page opens
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFavouriteCities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (tokenExpired) {
    return <TokenExpirationPage />;
  }

  if (loading) {
    return <LoadingIndicator />;
  }

  if (favouriteCities.length === 0) {
    return <NoFavouriteCityPresent />;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">Favourite cities</h1>
      <p className="mt-1 text-muted">
        {favouriteCities.length} saved {favouriteCities.length === 1 ? "city" : "cities"}
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {favouriteCities.map((favouriteCity) => (
          <DisplayFavouriteCity
            key={favouriteCity.favouriteCityId}
            favouriteCity={favouriteCity}
            currentUser={currentUser}
            loadOnDelete={loadFavouriteCities}
          />
        ))}
      </div>
    </div>
  );
};

export default FavouriteCities;
