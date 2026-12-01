package com.bptn.weatherapp.service;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.exception.domain.EmailExistException;
import com.bptn.weatherapp.exception.domain.EmailNotVerifiedException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.exception.domain.UsernameExistException;
import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.repository.UserRepository;
import com.bptn.weatherapp.security.JwtService;

@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    EmailService emailService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    JwtService jwtService;

    @Autowired
    ResourceProvider provider;

    public void validateUsernameAndEmail(String username, String emailId) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new UsernameExistException("Username already exists: " + username);
        }

        if (userRepository.findByEmailId(emailId).isPresent()) {
            throw new EmailExistException("Email already exists: " + emailId);
        }
    }

    public User signup(User user) {
        String normalizedUsername = user.getUsername().toLowerCase();
        String normalizedEmailId = user.getEmailId().toLowerCase();

        user.setUsername(normalizedUsername);
        user.setEmailId(normalizedEmailId);

        validateUsernameAndEmail(user.getUsername(), user.getEmailId());

        user.setEmailVerified(false);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setCreatedOn(Timestamp.from(Instant.now()));

        User savedUser = userRepository.save(user);
        emailService.sendVerificationEmail(savedUser);

        return savedUser;
    }

    public void verifyEmail() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + username));

        user.setEmailVerified(true);
        userRepository.save(user);
    }

    public static User isEmailVerified(User user) {
        if (user.getEmailVerified().equals(false)) {
            throw new EmailNotVerifiedException("Email requires verification: " + user.getEmailId());
        }

        return user;
    }

    private Authentication authenticate(String username, String password) {
        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(username, password);
        return authenticationManager.authenticate(authenticationToken);
    }

    public User authenticate(User user) {
        authenticate(user.getUsername(), user.getPassword());

        User authenticatedUser = userRepository.findByUsername(user.getUsername())
                .orElseThrow(() -> new UserNotFoundException("User not found: " + user.getUsername()));
        return isEmailVerified(authenticatedUser);
    }

    public HttpHeaders generateJwtHeader(String username) {
        HttpHeaders headers = new HttpHeaders();
        headers.add(
                HttpHeaders.AUTHORIZATION,
                provider.getJwtPrefix() + jwtService.generateJwtToken(username, provider.getJwtExpiration())
        );
        return headers;
    }

    public void sendResetPasswordEmail(String emailId) {

        Optional<User> opt = this.userRepository.findByEmailId(emailId);

        if (opt.isPresent()) {
            this.emailService.sendResetPasswordEmail(opt.get());
        } else {
            logger.debug("Email ID does not exist: {}", emailId);
        }
    }

    public void resetPassword(String password) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User not found: " + username));

        user.setPassword(this.passwordEncoder.encode(password));
        userRepository.save(user);
    }
}