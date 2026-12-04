import { Link } from "react-router-dom";
import { TbCloudSearch } from "react-icons/tb";
import EmptyState from "../EmptyState/EmptyState";

// Shown on the History page when the user hasn't searched for any city yet
const NoHistoryWeatherPresent = () => {
	return (
		<EmptyState
			icon={TbCloudSearch}
			title="No weather history yet"
			message="Search for a city on the Live Weather page and it will show up here."
		>
			<Link to="/currentWeatherData" className="btn-primary">
				Search live weather
			</Link>
		</EmptyState>
	);
};

export default NoHistoryWeatherPresent;
