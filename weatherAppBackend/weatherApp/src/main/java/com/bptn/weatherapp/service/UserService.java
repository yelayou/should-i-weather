package com.bptn.weatherapp.service;

import java.sql.Timestamp;
import java.time.Instant;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.exception.domain.EmailExistException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.exception.domain.UsernameExistException;
import com.bptn.weatherapp.repository.UserRepository;

@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    EmailService emailService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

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
}