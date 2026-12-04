import { useContext, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { TbCloud, TbHistory, TbLogout, TbMenu2, TbStar, TbSun, TbX } from "react-icons/tb";
import { AppContext } from "../../Context/AppContext";

const NAV_LINKS = [
	{ to: "/currentWeatherData", label: "Live Weather", icon: TbSun },
	{ to: "/historyWeatherData", label: "History", icon: TbHistory },
	{ to: "/favouriteCities", label: "Favourites", icon: TbStar },
];

// NavLink adds aria-current="page" to the active link; we style it too
const navLinkClass = ({ isActive }) =>
	`flex items-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition-colors ${
		isActive ? "bg-lilac text-ink" : "text-muted hover:bg-mist hover:text-ink"
	}`;

const Header = (props) => {
	const appContext = useContext(AppContext);
	const [showMenu, setShowMenu] = useState(false);

	const closeMenu = () => setShowMenu(false);

	const logout = () => {
		closeMenu();
		appContext.logout();
	};

	return (
		<>
			{/* lets keyboard users jump past the navigation (WCAG 2.4.1) */}
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-grape focus:shadow-lg"
			>
				Skip to content
			</a>
			<header className="sticky top-0 z-50 border-b border-lilac bg-white">
				<nav
					aria-label="Main"
					className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6"
				>
					{/* brand */}
					<Link to="/" onClick={closeMenu} className="flex items-center gap-2.5 rounded-xl py-1">
						<span className="brand-gradient flex h-10 w-10 items-center justify-center rounded-xl text-2xl text-white">
							<TbCloud aria-hidden="true" />
						</span>
						<span className="text-lg font-bold text-ink">Weather App</span>
					</Link>

					{/* mobile menu toggle */}
					<button
						type="button"
						className="btn-icon lg:hidden"
						aria-expanded={showMenu}
						aria-controls="main-menu"
						aria-label={showMenu ? "Close menu" : "Open menu"}
						onClick={() => setShowMenu(!showMenu)}
					>
						{showMenu ? <TbX aria-hidden="true" /> : <TbMenu2 aria-hidden="true" />}
					</button>

					{/* links: stacked on mobile when open, inline on large screens */}
					<div
						id="main-menu"
						className={`${showMenu ? "flex" : "hidden"} w-full flex-col gap-1 pb-2 lg:flex lg:w-auto lg:flex-row lg:items-center lg:pb-0`}
					>
						{NAV_LINKS.map(({ to, label, icon: Icon }) => (
							<NavLink key={to} to={to} onClick={closeMenu} className={navLinkClass}>
								<Icon className="text-xl" aria-hidden="true" />
								{label}
							</NavLink>
						))}
						<Link
							to="/login"
							onClick={logout}
							className="flex items-center gap-2 rounded-xl px-4 py-2.5 font-semibold text-muted transition-colors hover:bg-mist hover:text-ink lg:ml-2 lg:border-l lg:border-lilac lg:rounded-l-none"
						>
							<TbLogout className="text-xl" aria-hidden="true" />
							Logout
						</Link>
					</div>
				</nav>
			</header>
			<main id="main" tabIndex={-1} className="relative w-full flex-1 flex flex-col outline-none">
				{props.children}
			</main>
		</>
	);
};

export default Header;
