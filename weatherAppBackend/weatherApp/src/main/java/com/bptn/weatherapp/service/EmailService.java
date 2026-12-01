package com.bptn.weatherapp.service;

import java.io.UnsupportedEncodingException;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.security.JwtService;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Value("${spring.mail.username}")
    private String emailFrom;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ResourceProvider provider;

    @Autowired
    private TemplateEngine templateEngine;

    @Autowired
    private JavaMailSender javaMailSender;

    @Async
    public void sendVerificationEmail(User user) {
        sendEmail(
                user,
                provider.getClientVerifyParam(),
                "verify_email",
                String.format("Welcome %s %s", user.getFirstName(), user.getLastName()),
                provider.getClientVerifyExpiration()
        );
    }

    @Async
    public void sendResetPasswordEmail(User user) {
        sendEmail(
                user,
                this.provider.getClientResetParam(),
                "reset_password",
                "Reset your password",
                this.provider.getClientResetExpiration()
        );
    }

    private void sendEmail(User user, String clientParam, String templateName, String emailSubject, long expiration) {
        try {
            Context context = new Context();
            context.setVariable("user", user);
            context.setVariable("client", provider.getClientUrl());
            context.setVariable("param", clientParam);
            context.setVariable("token", jwtService.generateJwtToken(user.getUsername(), expiration));

            String process = templateEngine.process(templateName, context);

            MimeMessage mimeMessage = this.javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage);
            helper.setFrom(emailFrom, "WeatherApp - Obsidi Academy");
            helper.setSubject(emailSubject);
            helper.setText(process, true);
            helper.setTo(user.getEmailId());

            javaMailSender.send(mimeMessage);

            logger.debug("Email sent successfully to {}", user.getEmailId());
        } catch (MessagingException | UnsupportedEncodingException | MailException ex) {
            logger.error("Failed to send email to user: {}", user.getUsername(), ex);
        }
    }
}