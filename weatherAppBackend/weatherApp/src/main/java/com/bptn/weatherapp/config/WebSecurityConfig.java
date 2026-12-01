package com.bptn.weatherapp.config;
import jakarta.servlet.Filter;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.beans.factory.annotation.Autowired;
import com.bptn.weatherapp.filter.CustomAuthEntryPoint;
import com.bptn.weatherapp.filter.JwtAuthorizationFilter;
import com.bptn.weatherapp.provider.ResourceProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import static org.springframework.security.config.Customizer.withDefaults;
import org.springframework.boot.security.autoconfigure.web.servlet.PathRequest;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.util.Arrays;

@EnableAsync
@Configuration
@EnableWebSecurity
public class WebSecurityConfig {

    @Autowired
    ResourceProvider provider;

    @Autowired
    JwtAuthorizationFilter jwtAuthorizationFilter;

    @Autowired
    CustomAuthEntryPoint customAuthEntryPoint;

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    PathPatternRequestMatcher.Builder mvc() {
        return PathPatternRequestMatcher.withDefaults();
    }

    private RequestMatcher[] getMatchers(PathPatternRequestMatcher.Builder mvc) {

        return Arrays.stream(this.provider.getJwtExcludedUrls())
                .map(url -> mvc.matcher(url))
                .toArray(RequestMatcher[]::new);
    }
    @Bean("test")
    SecurityFilterChain securityFilterChainTest(HttpSecurity http, PathPatternRequestMatcher.Builder mvc) throws Exception {

        http.sessionManagement((session) -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests((requests) -> requests.requestMatchers(PathRequest.toH2Console()).permitAll()
                        .requestMatchers(this.getMatchers(mvc)).permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling((handler)-> handler.authenticationEntryPoint(this.customAuthEntryPoint))
                .addFilterBefore((Filter) this.jwtAuthorizationFilter, UsernamePasswordAuthenticationFilter.class)
                .headers((headers) -> headers.frameOptions((frame) -> frame.sameOrigin()))
                .cors(withDefaults())
                .csrf((csrf) -> csrf.disable());

        return http.build();
    }
    @Bean
    @ConditionalOnMissingBean(SecurityFilterChain.class)
    SecurityFilterChain securityFilterChain(HttpSecurity http, PathPatternRequestMatcher.Builder mvc) throws Exception {

        http.sessionManagement((session) -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests((requests) -> requests.requestMatchers(this.getMatchers(mvc)).permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling((handler)-> handler.authenticationEntryPoint(this.customAuthEntryPoint))
                .addFilterBefore((Filter) this.jwtAuthorizationFilter, UsernamePasswordAuthenticationFilter.class)
                .cors(withDefaults())
                .csrf((csrf) -> csrf.disable());

        return http.build();
    }
}
