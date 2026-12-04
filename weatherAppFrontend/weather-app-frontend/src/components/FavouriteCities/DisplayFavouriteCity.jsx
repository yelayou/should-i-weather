import { useState } from "react";
import { TbCalendar, TbMapPin, TbTrash, TbWorldLatitude, TbWorldLongitude } from "react-icons/tb";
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
    <article className="weather-card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        {/* city name, country code */}
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lilac text-grape">
            <TbMapPin aria-hidden="true" />
          </span>
          {city.name}, {city.country?.countryCode}
        </h2>
        {loadOnDelete && (
          <button
            type="button"
            onClick={deleteCity}
            disabled={deleting}
            aria-label={`Remove ${city.name} from favourites`}
            title="Remove from favourites"
            className="btn-icon -mt-1 -mr-2 text-muted hover:bg-red-50 hover:text-red-700"
          >
            <TbTrash aria-hidden="true" />
          </button>
        )}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-mist p-3">
          <dt className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted">
            <TbWorldLatitude aria-hidden="true" className="text-grape" /> Latitude
          </dt>
          <dd className="mt-0.5 font-semibold">{city.latitude}</dd>
        </div>
        <div className="rounded-xl bg-mist p-3">
          <dt className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted">
            <TbWorldLongitude aria-hidden="true" className="text-grape" /> Longitude
          </dt>
          <dd className="mt-0.5 font-semibold">{city.longitude}</dd>
        </div>
      </dl>
      {/* when the city was added to favourites */}
      <p className="mt-4 flex items-center gap-1.5 text-sm text-muted">
        <TbCalendar aria-hidden="true" />
        Added {new Date(favouriteCity.createdOn).toLocaleString()}
      </p>
    </article>
  );
};

export default DisplayFavouriteCity;
