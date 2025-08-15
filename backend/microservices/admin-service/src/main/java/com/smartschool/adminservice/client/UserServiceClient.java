package com.smartschool.adminservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;

@FeignClient(name = "user-service")
public interface UserServiceClient {

    @GetMapping("/api/users")
    List<Map<String, Object>> getAllUsers();

    @GetMapping("/api/users/stats")
    Map<String, Object> getUserStats();

    @GetMapping("/api/users/{id}")
    Map<String, Object> getUserById(@PathVariable("id") Long id);

    @PutMapping("/api/users/{id}/role")
    Map<String, Object> updateUserRole(@PathVariable("id") Long id, @RequestParam("role") String role);

    @PutMapping("/api/users/{id}/status")
    Map<String, Object> toggleUserStatus(@PathVariable("id") Long id);
}