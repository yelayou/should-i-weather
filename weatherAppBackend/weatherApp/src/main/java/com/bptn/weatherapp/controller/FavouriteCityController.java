package com.bptn.weatherapp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.domain.FavouriteCityResponse;
import com.bptn.weatherapp.service.FavouriteCityService;

@CrossOrigin(exposedHeaders = "Authorization")
@RestController
@RequestMapping("/favourite")
public class FavouriteCityController {

	final Logger logger = LoggerFactory.getLogger(this.getClass());

	@Autowired
	FavouriteCityService favouriteCityService;

	@PostMapping("/city/{cityId}")
	public void createFavouriteCity(@PathVariable Integer cityId) {

		logger.debug("Creating Favourite City, cityId: {}", cityId);

		this.favouriteCityService.createFavouriteCity(cityId);
	}

	@GetMapping("/cities")
	public FavouriteCityResponse getFavouriteCities() {

		logger.debug("Getting Favourite Cities");

		return this.favouriteCityService.getFavouriteCities();
	}

	@DeleteMapping("/{favouriteCityId}")
	public void deleteFavouriteCity(@PathVariable Integer favouriteCityId) {

		logger.debug("Deleting Favourite City, favouriteCityId: {}", favouriteCityId);

		this.favouriteCityService.deleteFavouriteCity(favouriteCityId);
	}
}
