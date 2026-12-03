import {BsEye, BsWater, BsThermometer, BsWind} from "react-icons/bs";
import {WiBarometer, WiDegrees, WiSunrise, WiSunset, WiWindDeg, WiCelsius} from "react-icons/wi";
import {TbWorldLatitude, TbWorldLongitude} from "react-icons/tb";
import {AiFillStar} from "react-icons/ai";
import {HiSparkles} from "react-icons/hi2";
import {useEffect, useState} from "react";
import toast from "react-hot-toast";
import {createFavouriteCityApi, getFavouriteCitiesApi} from "../../util/ApiUtil";
import Overlay from "../Overlay/Overlay";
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

    //getting the icon from the weather response
    let iconCode = apiResponse.icon;

//generating image url with the icone code
    let iconUrl = "http://openweathermap.org/img/w/" + iconCode + ".png";
    return (
        <div>
            {/* card top */}
            <div className="flex items-center gap-x-5">
                {/* icon */}
                <div>
                    <img src={iconUrl} />
                </div>
                <div>
                    {/* city name, country code */}
                    <div className="text-2xl font-semibold">
                        {apiResponse.city.name}, {apiResponse.city.country.countryCode}
                    </div>
                    {/* date */}
                    <div>Last Updated: {apiResponse.updatedOn}</div>
                </div>
                {/* favourite star: yellow when the city is already a favourite */}
                {currentUser && (
                    <button
                        type="button"
                        onClick={addFavourite}
                        disabled={saving}
                        title={isFavourite ? "Already in your favourites" : "Add to favourites"}
                        className={`ml-auto text-4xl transition ${isFavourite ? "text-yellow-400" : "text-white hover:text-yellow-200"}`}
                    >
                        <AiFillStar />
                    </button>
                )}
            </div>
            {/* card body */}
            <div className="my-8">
                <div className="flex justify-center items-center">
                    {/* temp */}
                    <div className="text-[144px] leading-none font-light">
                        {parseInt(apiResponse.temp)}
                    </div>
                    {/* celsius icon */}
                    <div className="text-6xl">
                        <WiCelsius />
                    </div>
                </div>
                {/* weather description */}
                <div className="capitalize text-center">
                    {apiResponse.description}
                    <br />
                    {/* weather cloudiness */}
                    Cloudiness {apiResponse.cloudsAll} %
                </div>
            </div>
            {/* card bottom */}
            <div className="max-w-[378px] mx-auto flex flex-col gap-y-6">
                <div className="flex justify-between">
                    <div className="flex items-center gap-x-2">
                        {/* latitude icon */}
                        <div className="text-[20px]">
                            <TbWorldLatitude />
                        </div>
                        <div>
                            {/* Latitude */}
                            Latitude{" "}
                            <span className="ml-2">{apiResponse.city.latitude} </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-x-2">
                        {/* longitude icon */}
                        <div className="text-[20px]">
                            <TbWorldLongitude />
                        </div>
                        <div className="flex">
                            {/* Longitude */}
                            Longitude{" "}
                            <span className="ml-2">{apiResponse.city.longitude}</span>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between">
                    <div className="flex items-center gap-x-2">
                        {/* Visibility icon */}
                        <div className="text-[20px]">
                            <BsEye />
                        </div>
                        <div>
                            {/* Visibility */}
                            Visibility{" "}
                            <span className="ml-2">{apiResponse.visibility / 1000} km</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <BsThermometer />
                        </div>
                        <div className="flex">
                            {/* Feels Like */}
                            Feels like
                            <div className="flex ml-2 text-3xl">
                                {parseInt(apiResponse.feelsLike)}
                                <WiCelsius />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between">
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <BsWater />
                        </div>
                        <div>
                            {/* Humidity */}
                            Humidity
                            <span className="ml-2">{apiResponse.humidity} %</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <BsWind />
                        </div>
                        <div>
                            {/* Wind Speed*/}
                            Wind Speed{" "}
                            <span className="ml-2">{apiResponse.windSpeed} m/s</span>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between">
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <BsThermometer />
                        </div>
                        <div className="flex">
                            {/* Min Temp */}
                            Min Temp
                            <div className="flex ml-2 text-3xl">
                                {parseInt(apiResponse.tempMin)}
                                <WiCelsius />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <BsThermometer />
                        </div>
                        <div className="flex">
                            {/* Max Temp */}
                            Max Temp
                            <div className="flex ml-2 text-3xl">
                                {parseInt(apiResponse.tempMax)}
                                <WiCelsius />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between">
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <WiSunrise />
                        </div>
                        <div className="flex">
                            {/* Sunrise*/}
                            Sunrise
                            <div className="flex ml-2 text-1xl">
                                {new Date(apiResponse.sunrise).toLocaleTimeString()}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <WiSunset />
                        </div>
                        <div className="flex">
                            {/* Sunset */}
                            Sunset
                            <div className="flex ml-2 text-1xl">
                                {new Date(apiResponse.sunset).toLocaleTimeString()}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between">
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <WiWindDeg />
                        </div>
                        <div className="flex">
                            {/* Wind direction */}
                            Wind Direction
                            <div className="flex ml-2 text-1xl">
                                {apiResponse.windDirection}
                                <div className="text-3xl">
                                    <WiDegrees />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-x-2">
                        {/* icon */}
                        <div className="text-[20px]">
                            <WiBarometer />
                        </div>
                        <div className="flex">
                            {/* Pressure */}
                            Pressure
                            <div className="flex ml-2 text-1xl">
                                {apiResponse.pressure} hPa
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* AI feature buttons */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                    type="button"
                    onClick={() => setOverlay("summary")}
                    className="flex items-center justify-center gap-2 px-4 py-2 text-white bg-purple-700 rounded-md hover:bg-purple-600"
                >
                    <HiSparkles className="text-lg" />
                    Weather Summary
                </button>
                <button
                    type="button"
                    onClick={() => setOverlay("shouldI")}
                    className="flex items-center justify-center gap-2 px-4 py-2 text-white bg-purple-700 rounded-md hover:bg-purple-600"
                >
                    <HiSparkles className="text-lg" />
                    Should I…?
                </button>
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

export default DisplayWeatherData