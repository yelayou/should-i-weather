import { Link } from "react-router-dom";
import { TbStar } from "react-icons/tb";
import EmptyState from "../EmptyState/EmptyState";

// Shown on the Favourite Cities page when the user hasn't added any favourites yet
const NoFavouriteCityPresent = () => {
	return (
		<EmptyState
			icon={TbStar}
			title="No favourite cities yet"
			message="Search for a city on the Live Weather page and tap the star to add it to your favourites."
		>
			<Link to="/currentWeatherData" className="btn-primary">
				Find a city
			</Link>
		</EmptyState>
	);
};

export default NoFavouriteCityPresent;
