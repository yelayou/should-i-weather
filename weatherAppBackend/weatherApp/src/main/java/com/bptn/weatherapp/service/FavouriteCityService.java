package com.bptn.weatherapp.service;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.domain.FavouriteCityResponse;
import com.bptn.weatherapp.exception.domain.CityNotFoundException;
import com.bptn.weatherapp.exception.domain.FavouriteCityExistsException;
import com.bptn.weatherapp.exception.domain.FavouriteCityMaxReachedException;
import com.bptn.weatherapp.exception.domain.FavouriteCityNotFoundException;
import com.bptn.weatherapp.exception.domain.FavouriteCityNotUserException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.jpa.City;
import com.bptn.weatherapp.jpa.FavouriteCity;
import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.repository.CityRepository;
import com.bptn.weatherapp.repository.FavouriteCityRepository;
import com.bptn.weatherapp.repository.UserRepository;

@Service
public class FavouriteCityService {

	final Logger logger = LoggerFactory.getLogger(this.getClass());

	@Autowired
	FavouriteCityRepository favouriteCityRepository;

	@Autowired
	UserRepository userRepository;

	@Autowired
	CityRepository cityRepository;

	@Autowired
	ResourceProvider provider;

	/* Every method starts from the logged-in user, whose username the JWT filter put in the SecurityContext. */
	private User getCurrentUser() {

		String username = SecurityContextHolder.getContext().getAuthentication().getName();

		return this.userRepository.findByUsername(username)
				.orElseThrow(() -> new UserNotFoundException(String.format("Username doesn't exist, %s", username)));
	}

	public void createFavouriteCity(Integer cityId) {

		User user = this.getCurrentUser();

		City city = this.cityRepository.findById(cityId)
				.orElseThrow(() -> new CityNotFoundException(String.format("City doesn't exist, %d", cityId)));

		this.favouriteCityRepository.findByUserAndCity(user, city).ifPresent(f -> {
			throw new FavouriteCityExistsException(
					String.format("City is already a favourite, %s", city.getName()));
		});

		int max = this.provider.getMaxFavouriteCities();

		if (this.favouriteCityRepository.countByUser(user) >= max) {
			throw new FavouriteCityMaxReachedException(
					String.format("Maximum number of favourite cities reached, %d", max));
		}

		FavouriteCity favouriteCity = new FavouriteCity();
		favouriteCity.setUser(user);
		favouriteCity.setCity(city);
		favouriteCity.setCreatedOn(Timestamp.from(Instant.now()));

		this.favouriteCityRepository.save(favouriteCity);

		logger.debug("Favourite City created, username: {}, cityId: {}", user.getUsername(), cityId);
	}

	public FavouriteCityResponse getFavouriteCities() {

		User user = this.getCurrentUser();

		List<FavouriteCity> favouriteCities = this.favouriteCityRepository.findByUser(user);

		return new FavouriteCityResponse(favouriteCities, this.provider.getMaxFavouriteCities());
	}

	public void deleteFavouriteCity(Integer favouriteCityId) {

		User user = this.getCurrentUser();

		FavouriteCity favouriteCity = this.favouriteCityRepository.findById(favouriteCityId)
				.orElseThrow(() -> new FavouriteCityNotFoundException(
						String.format("Favourite City doesn't exist, %d", favouriteCityId)));

		if (!favouriteCity.getUser().getUserId().equals(user.getUserId())) {
			throw new FavouriteCityNotUserException(
					String.format("Favourite City doesn't belong to the user, %d", favouriteCityId));
		}

		this.favouriteCityRepository.delete(favouriteCity);

		logger.debug("Favourite City deleted, username: {}, favouriteCityId: {}", user.getUsername(), favouriteCityId);
	}
}
