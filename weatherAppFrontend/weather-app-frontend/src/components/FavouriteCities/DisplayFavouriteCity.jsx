import { useState } from "react";
import { BsTrash } from "react-icons/bs";
import { TbWorldLatitude, TbWorldLongitude } from "react-icons/tb";
import toast from "react-hot-toast";
import { deleteFavouriteCityApi } from "../../util/ApiUtil";

// One favourite city card. The delete button only shows when loadOnDelete is passed,
// which the parent uses to reload the list after a city is deleted.
const DisplayFavouriteCity = ({ favouriteCity, currentUser, loadOnDelete }) => {
  const [deleting, setDeleting] = useState(false);
  const { city } = favouriteCity;

  const deleteCity = async () => {
    setDeleting(true);
    const apiResponse = await deleteFavouriteCityApi(
      currentUser.token,
      favouriteCity.favouriteCityId,
    );
    setDeleting(false);

    if (apiResponse.status === 1) {
      toast(`${city.name} has been removed from your favourites`);
      loadOnDelete();
    } else {
      toast(apiResponse.payLoad);
    }
  };

  return (
    <div className="w-full sm:w-[320px] bg-black/20 backdrop-blur-[32px] rounded-2xl p-5 text-purple-900 shadow-lg">
      <div className="flex items-start justify-between">
        {/* city name, country code */}
        <div className="text-2xl font-semibold">
          {city.name}, {city.country?.countryCode}
        </div>
        {loadOnDelete && (
          <button
            type="button"
            onClick={deleteCity}
            disabled={deleting}
            title="Remove from favourites"
            className="text-xl text-purple-800 hover:text-red-600 disabled:opacity-50"
          >
            <BsTrash />
          </button>
        )}
      </div>
      <div className="flex items-center gap-x-2 mt-3">
        <TbWorldLatitude />
        Latitude <span className="ml-1">{city.latitude}</span>
      </div>
      <div className="flex items-center gap-x-2 mt-1">
        <TbWorldLongitude />
        Longitude <span className="ml-1">{city.longitude}</span>
      </div>
      {/* when the city was added to favourites */}
      <div className="text-sm mt-3">
        Last Updated: {new Date(favouriteCity.createdOn).toLocaleString()}
      </div>
    </div>
  );
};

export default DisplayFavouriteCity;
