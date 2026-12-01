package com.bptn.weatherapp.domain;

import java.util.List;

import com.bptn.weatherapp.jpa.FavouriteCity;

public class FavouriteCityResponse {

	private List<FavouriteCity> favouriteCities;

	private int maxFavouriteCities;

	public FavouriteCityResponse(List<FavouriteCity> favouriteCities, int maxFavouriteCities) {
		this.favouriteCities = favouriteCities;
		this.maxFavouriteCities = maxFavouriteCities;
	}

	public List<FavouriteCity> getFavouriteCities() {
		return favouriteCities;
	}

	public int getMaxFavouriteCities() {
		return maxFavouriteCities;
	}
}
