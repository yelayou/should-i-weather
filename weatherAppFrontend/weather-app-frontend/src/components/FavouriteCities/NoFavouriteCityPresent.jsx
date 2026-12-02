import { AiOutlineStar } from "react-icons/ai";

// Shown on the Favourite Cities page when the user hasn't added any favourites yet
const NoFavouriteCityPresent = () => {
  return (
    <div className="flex items-center justify-center min-h-screen p-5 min-w-screen">
      <div className="max-w-xl p-8 text-center text-indigo-900 bg-black/20 shadow-xl lg:max-w-3xl rounded-3xl lg:p-12">
        <h3 className="text-2xl font-bold">No favourite cities yet</h3>
        <div className="flex justify-center my-6">
          <AiOutlineStar className="text-8xl text-yellow-400" />
        </div>
        <p>
          Search for a city on the Live Weather Data page and click the star to
          add it to your favourites.
        </p>
      </div>
    </div>
  );
};

export default NoFavouriteCityPresent;
