package com.smartschool.adminservice.controller;

import com.smartschool.adminservice.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAdminDashboard(
            @RequestParam(value = "timeRange", defaultValue = "30d") String timeRange) {
        Map<String, Object> dashboardData = adminDashboardService.getAdminDashboard(timeRange);
        return ResponseEntity.ok(dashboardData);
    }

    @GetMapping("/system-overview")
    public ResponseEntity<Map<String, Object>> getSystemOverview() {
        Map<String, Object> systemData = adminDashboardService.getSystemOverview();
        return ResponseEntity.ok(systemData);
    }

    @GetMapping("/recent-activities")
    public ResponseEntity<Map<String, Object>> getRecentActivities(
            @RequestParam(value = "limit", defaultValue = "10") int limit) {
        Map<String, Object> activities = adminDashboardService.getRecentActivities(limit);
        return ResponseEntity.ok(activities);
    }

    @GetMapping("/performance-metrics")
    public ResponseEntity<Map<String, Object>> getPerformanceMetrics(
            @RequestParam(value = "timeRange", defaultValue = "30d") String timeRange) {
        Map<String, Object> metrics = adminDashboardService.getPerformanceMetrics(timeRange);
        return ResponseEntity.ok(metrics);
    }

    @GetMapping("/system-health")
    public ResponseEntity<Map<String, Object>> getSystemHealth() {
        Map<String, Object> health = adminDashboardService.getSystemHealth();
        return ResponseEntity.ok(health);
    }

    @GetMapping("/quick-stats")
    public ResponseEntity<Map<String, Object>> getQuickStats() {
        Map<String, Object> stats = adminDashboardService.getQuickStats();
        return ResponseEntity.ok(stats);
    }
}