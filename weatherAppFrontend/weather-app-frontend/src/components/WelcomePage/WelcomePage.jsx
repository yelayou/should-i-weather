import { Link } from "react-router-dom";
import { TbArrowRight, TbHistory, TbSparkles, TbStar, TbSun } from "react-icons/tb";
// 1200px WebP copy of sky.png (33 KB instead of 5.5 MB)
import skyBanner from "../../images/sky-banner.webp";

const FEATURES = [
	{
		to: "/currentWeatherData",
		icon: TbSun,
		title: "Live weather",
		text: "Search any city for current conditions, wind, sunrise and more.",
	},
	{
		to: "/currentWeatherData",
		icon: TbSparkles,
		title: "Should I…?",
		text: "Ask the AI whether to bike, picnic or bring an umbrella, based on the forecast.",
	},
	{
		to: "/historyWeatherData",
		icon: TbHistory,
		title: "History",
		text: "Flip back through every city you've looked up.",
	},
	{
		to: "/favouriteCities",
		icon: TbStar,
		title: "Favourites",
		text: "Keep the cities you care about one tap away.",
	},
];

// eased fade for the sky photo: transparent on the left, fully visible near the right
const SKY_FADE =
	"linear-gradient(to right, transparent 0%, rgba(0,0,0,.04) 15%, rgba(0,0,0,.18) 30%, rgba(0,0,0,.45) 50%, rgba(0,0,0,.75) 70%, black 90%)";

const WelcomePage = ({ currentUser }) => {
	return (
		<div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
			{/* hero: the page's one gradient, with the sky photo fading in on the right */}
			<section className="brand-gradient [--gradient-angle:160deg] relative overflow-hidden rounded-3xl px-6 py-10 text-white sm:px-10 sm:py-14">
				{/* decorative: hidden on phones so the text keeps the full width.
				    - eased mask: the photo fades in gradually over most of its width (no seam)
				    - soft-light blend: the sky takes on the gradient's purple, so it melts into it */}
				<img
					src={skyBanner}
					alt=""
					aria-hidden="true"
					className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[65%] object-cover mix-blend-soft-light md:block"
					style={{ maskImage: SKY_FADE, WebkitMaskImage: SKY_FADE }}
				/>
				<div className="relative md:max-w-[50%]">
					<p className="text-sm font-semibold uppercase tracking-widest text-white/85">Weather App</p>
					<h1 className="mt-2 text-4xl font-bold sm:text-5xl">Welcome, {currentUser.username}</h1>
					<p className="mt-3 max-w-xl text-lg text-white/90">
						Everything you need to know about the weather, one glance away.
					</p>
					<Link
						to="/currentWeatherData"
						className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-grape transition-colors hover:bg-lilac"
					>
						Check the weather
						<TbArrowRight aria-hidden="true" />
					</Link>
				</div>
			</section>

			{/* quick links */}
			<h2 className="mt-10 text-xl font-bold text-ink">What you can do</h2>
			<ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{FEATURES.map(({ to, icon: Icon, title, text }) => (
					<li key={title}>
						<Link
							to={to}
							className="card group flex h-full flex-col p-5 transition-colors hover:border-orchid"
						>
							<span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lilac text-2xl text-grape">
								<Icon aria-hidden="true" />
							</span>
							<span className="mt-4 flex items-center gap-1 font-bold text-ink">
								{title}
								<TbArrowRight
									aria-hidden="true"
									className="transition-transform group-hover:translate-x-1"
								/>
							</span>
							<span className="mt-1 text-sm text-muted">{text}</span>
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
};

export default WelcomePage;
