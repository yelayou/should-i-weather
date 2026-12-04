import {
    TbCompass,
    TbDroplet,
    TbEye,
    TbFileText,
    TbGauge,
    TbMapPin,
    TbSparkles,
    TbStar,
    TbStarFilled,
    TbSunrise,
    TbSunset,
    TbTemperature,
    TbWind,
} from "react-icons/tb";
import {
    WiCloud,
    WiCloudy,
    WiDayCloudy,
    WiDaySunny,
    WiFog,
    WiNa,
    WiNightAltCloudy,
    WiNightClear,
    WiRain,
    WiShowers,
    WiSnow,
    WiThunderstorm,
} from "react-icons/wi";
import {createElement, useEffect, useState} from "react";
import toast from "react-hot-toast";
import {createFavouriteCityApi, getFavouriteCitiesApi} from "../../util/ApiUtil";
import Overlay from "../Overlay/Overlay";
import {formatCityTime} from "../../util/timeUtil";
import ShouldI from "../ShouldI/ShouldI";
import WeatherSummary from "../WeatherSummary/WeatherSummary";

// currentUser is optional: when it's passed (Live Weather Data page) the card shows a
// favourite star; when it isn't (History page) the star is hidden.
const DisplayWeatherData = ({ apiResponse, currentUser }) => {
    // favouriteCities: the user's favourite cities, used to colour the star
    const [favouriteCities, setFavouriteCities] = useState([]);
    const [saving, setSaving] = useState(false);
    // overlay: which AI feature layover is open (null = closed)
    const [overlay, setOverlay] = useState(null);

    // fetch the user's favourite cities when the card mounts
    useEffect(() => {
        if (!currentUser) return;
        getFavouriteCitiesApi(currentUser.token).then((res) => {
            if (res.status === 1) {
                setFavouriteCities(res.payLoad.favouriteCities ?? []);
            }
        });
    }, [currentUser]);

    // is the city on this card already a favourite?
    const isFavourite = favouriteCities.some(
        (favourite) => favourite.city.cityId === apiResponse.city.cityId
    );

    // add the city on this card to the user's favourites
    const addFavourite = async () => {
        if (isFavourite) {
            toast("This city is already in your favourites");
            return;
        }
        setSaving(true);
        const res = await createFavouriteCityApi(currentUser.token, apiResponse.city.cityId);
        if (res.status === 1) {
            toast("The city has been added to your favourites. You can now view it on your Favourite Cities page!");
            // reload so the star turns yellow
            const updated = await getFavouriteCitiesApi(currentUser.token);
            if (updated.status === 1) {
                setFavouriteCities(updated.payLoad.favouriteCities ?? []);
            }
        } else {
            toast(res.payLoad);
        }
        setSaving(false);
    };

    // sunrise/sunset in the city's own local time (not the browser's)
    const toTime = (value) => formatCityTime(value, apiResponse.city.timezone);

    // label + value tiles under the temperature
    const stats = [
        { icon: TbTemperature, label: "Feels like", value: `${Math.round(apiResponse.feelsLike)}°C` },
        { icon: TbDroplet, label: "Humidity", value: `${apiResponse.humidity}%` },
        { icon: TbWind, label: "Wind", value: `${apiResponse.windSpeed} m/s` },
        { icon: TbCompass, label: "Wind direction", value: `${apiResponse.windDirection}°` },
        { icon: TbGauge, label: "Pressure", value: `${apiResponse.pressure} hPa` },
        { icon: TbEye, label: "Visibility", value: `${apiResponse.visibility / 1000} km` },
        { icon: TbSunrise, label: "Sunrise", value: toTime(apiResponse.sunrise) },
        { icon: TbSunset, label: "Sunset", value: toTime(apiResponse.sunset) },
    ];

    return (
        <div>
            {/* hero: the one gradient on the page; white text is 8:1+ on it */}
            <section
                aria-label={`Current weather in ${apiResponse.city.name}`}
                className="brand-gradient px-6 py-6 text-white sm:px-8"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 className="flex items-center gap-1.5 text-2xl font-bold">
                            <TbMapPin aria-hidden="true" className="shrink-0" />
                            {apiResponse.city.name}, {apiResponse.city.country.countryCode}
                        </h2>
                        <p className="mt-1 text-sm text-white/85">Last updated {apiResponse.updatedOn}</p>
                    </div>
                    {/* favourite star: only on the Live Weather page */}
                    {currentUser && (
                        <button
                            type="button"
                            onClick={addFavourite}
                            disabled={saving}
                            aria-pressed={isFavourite}
                            aria-label={isFavourite ? `${apiResponse.city.name} is in your favourites` : `Add ${apiResponse.city.name} to favourites`}
                            title={isFavourite ? "Already in your favourites" : "Add to favourites"}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-2xl transition-colors hover:bg-white/25 disabled:opacity-50"
                        >
                            {isFavourite ? (
                                <TbStarFilled aria-hidden="true" className="text-yellow-300" />
                            ) : (
                                <TbStar aria-hidden="true" />
                            )}
                        </button>
                    )}
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                    <div>
                        <p className="text-7xl font-light leading-none sm:text-8xl">
                            {Math.round(apiResponse.temp)}°<span className="text-4xl align-top sm:text-5xl">C</span>
                        </p>
                        <p className="mt-3 text-lg font-medium capitalize">{apiResponse.description}</p>
                        <p className="text-sm text-white/85">
                            H {Math.round(apiResponse.tempMax)}° · L {Math.round(apiResponse.tempMin)}° · Clouds {apiResponse.cloudsAll}%
                        </p>
                    </div>
                    <WeatherIcon code={apiResponse.icon} aria-hidden="true" className="shrink-0 text-8xl sm:text-9xl" />
                </div>
            </section>

            {/* details */}
            <div className="px-6 py-6 sm:px-8">
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {stats.map(({ icon: Icon, label, value }) => (
                        <div key={label} className="rounded-2xl bg-mist p-3">
                            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                                <Icon aria-hidden="true" className="text-base text-grape" />
                                {label}
                            </dt>
                            <dd className="mt-1 text-lg font-semibold text-ink">{value}</dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-3 text-xs text-muted">
                    Lat {apiResponse.city.latitude} · Lon {apiResponse.city.longitude}
                </p>

                {/* AI feature buttons */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <button type="button" onClick={() => setOverlay("summary")} className="btn-secondary">
                        <TbFileText aria-hidden="true" className="text-lg" />
                        Weather Summary
                    </button>
                    <button type="button" onClick={() => setOverlay("shouldI")} className="btn-primary">
                        <TbSparkles aria-hidden="true" className="text-lg" />
                        Should I…?
                    </button>
                </div>
            </div>
            {overlay === "summary" && (
                <Overlay
                    title={`AI Weather Summary for ${apiResponse.city.name}`}
                    onClose={() => setOverlay(null)}
                >
                    <WeatherSummary city={apiResponse.city} weather={apiResponse} />
                </Overlay>
            )}
            {overlay === "shouldI" && (
                <Overlay
                    title={`Should I…? in ${apiResponse.city.name}`}
                    onClose={() => setOverlay(null)}
                >
                    <ShouldI city={apiResponse.city} />
                </Overlay>
            )}
        </div>
    );
}

// OpenWeather icon codes ("10d", "01n", ...) -> flat weather icons
// https://openweathermap.org/weather-conditions
const weatherIconFor = (code = "") => {
    const night = code.endsWith("n");
    switch (code.slice(0, 2)) {
        case "01": return night ? WiNightClear : WiDaySunny;
        case "02": return night ? WiNightAltCloudy : WiDayCloudy;
        case "03": return WiCloud;
        case "04": return WiCloudy;
        case "09": return WiShowers;
        case "10": return WiRain;
        case "11": return WiThunderstorm;
        case "13": return WiSnow;
        case "50": return WiFog;
        default: return WiNa;
    }
};

const WeatherIcon = ({ code, ...props }) => createElement(weatherIconFor(code), props);

export default DisplayWeatherData
