package com.smartschool.apigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@SpringBootApplication
public class ApiGatewayApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
    
    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                // User Service Routes
                .route("user-service", r -> r
                        .path("/api/users/**", "/api/auth/**", "/api/roles/**")
                        .uri("lb://user-service"))
                
                // Teacher Service Routes
                .route("teacher-service", r -> r
                        .path("/api/teachers/**", "/api/subjects/**", "/api/classes/**")
                        .uri("lb://teacher-service"))
                
                // Student Service Routes
                .route("student-service", r -> r
                        .path("/api/students/**", "/api/guardians/**", "/api/enrollments/**")
                        .uri("lb://student-service"))
                
                // Attendance Service Routes
                .route("attendance-service", r -> r
                        .path("/api/attendance/**")
                        .uri("lb://attendance-service"))
                
                // Assignment Service Routes
                .route("assignment-service", r -> r
                        .path("/api/assignments/**", "/api/submissions/**")
                        .uri("lb://assignment-service"))
                
                // Notification Service Routes
                .route("notification-service", r -> r
                        .path("/api/notifications/**", "/api/announcements/**")
                        .uri("lb://notification-service"))
                
                // Admin Service Routes
                .route("admin-service", r -> r
                        .path("/api/admin/**", "/api/dashboard/**", "/api/reports/**")
                        .uri("lb://admin-service"))
                
                .build();
    }
    
    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration corsConfiguration = new CorsConfiguration();
        corsConfiguration.setAllowedOriginPatterns(Arrays.asList("*"));
        corsConfiguration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        corsConfiguration.setAllowedHeaders(Arrays.asList("*"));
        corsConfiguration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfiguration);
        
        return new CorsWebFilter(source);
    }
}