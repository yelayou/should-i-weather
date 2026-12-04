import { useContext } from "react";
import { Link } from "react-router-dom";
import { TbLock } from "react-icons/tb";
import { AppContext } from "../../Context/AppContext";
import EmptyState from "../EmptyState/EmptyState";

// Clears the expired session and goes to the login page
const TokenExpirationPage = () => {
	const appContext = useContext(AppContext);

	return (
		<EmptyState
			icon={TbLock}
			title="Your session has expired"
			message="For your security we signed you out. Log in again to keep going."
		>
			<Link to="/login" onClick={() => appContext.logout()} className="btn-primary">
				Go to login
			</Link>
		</EmptyState>
	);
};

export default TokenExpirationPage;
