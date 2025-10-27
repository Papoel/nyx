package com.papoel.nyx.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configuration CORS pour permettre les requêtes du frontend Angular
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")  // Autorise CORS pour toutes les routes commençant par /api
        .allowedOrigins("http://localhost:4200")  // Autorise les requêtes depuis le frontend Angular
        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Méthodes HTTP autorisées
        .allowedHeaders("*")  // Autorise tous les headers
        .allowCredentials(true)  // Autorise l'envoi de cookies/credentials
        .maxAge(3600);  // Cache la configuration CORS pendant 1 heure
    }
}
