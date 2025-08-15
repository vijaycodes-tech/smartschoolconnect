package com.smartschool.adminservice.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final Random random = new Random();

    public Map<String, Object> getAdminDashboard(String timeRange) {
        // Generate realistic dashboard data based on time range
        return Map.of(
            "newUsersThisMonth", generateStatByTimeRange(timeRange, 15, 150),
            "newStudentsThisMonth", generateStatByTimeRange(timeRange, 10, 120),
            "newTeachersThisMonth", generateStatByTimeRange(timeRange, 1, 15),
            "activeClasses", 42,
            "todayAttendanceRate", 87.5,
            "pendingSubmissions", 23,
            "systemUptime", 99.8,
            "performanceData", generatePerformanceData(timeRange),
            "timeRange", timeRange,
            "lastUpdated", LocalDateTime.now()
        );
    }

    public Map<String, Object> getSystemOverview() {
        return Map.of(
            "healthScore", 98.5,
            "totalServices", 8,
            "servicesUp", 8,
            "servicesDown", 0,
            "avgResponseTime", 245.5,
            "errorRate", 0.02,
            "throughput", 1250,
            "memoryUsage", 67.8,
            "cpuUsage", 34.2,
            "diskUsage", 45.6,
            "networkLatency", 12.5
        );
    }

    public Map<String, Object> getRecentActivities(int limit) {
        List<Map<String, Object>> activities = List.of(
            Map.of(
                "id", 1,
                "type", "USER_REGISTRATION",
                "description", "New student John Doe registered",
                "user", "John Doe",
                "timestamp", LocalDateTime.now().minusHours(1),
                "severity", "INFO"
            ),
            Map.of(
                "id", 2,
                "type", "ASSIGNMENT_SUBMISSION", 
                "description", "Assignment 'Math Quiz 1' submitted by 15 students",
                "user", "System",
                "timestamp", LocalDateTime.now().minusHours(2),
                "severity", "INFO"
            ),
            Map.of(
                "id", 3,
                "type", "ATTENDANCE_ALERT",
                "description", "Low attendance rate in Class 10-A (75%)",
                "user", "Attendance System",
                "timestamp", LocalDateTime.now().minusHours(3),
                "severity", "WARNING"
            ),
            Map.of(
                "id", 4,
                "type", "TEACHER_UPDATE",
                "description", "Teacher profile updated: Mrs. Smith",
                "user", "Mrs. Smith",
                "timestamp", LocalDateTime.now().minusHours(4),
                "severity", "INFO"
            ),
            Map.of(
                "id", 5,
                "type", "SYSTEM_BACKUP",
                "description", "Daily system backup completed successfully",
                "user", "System",
                "timestamp", LocalDateTime.now().minusHours(6),
                "severity", "SUCCESS"
            )
        );

        return Map.of(
            "activities", activities.subList(0, Math.min(activities.size(), limit)),
            "total", activities.size(),
            "hasMore", activities.size() > limit
        );
    }

    public Map<String, Object> getPerformanceMetrics(String timeRange) {
        return Map.of(
            "userGrowth", generateTrendData(timeRange, 100, 10),
            "attendanceMetrics", generateTrendData(timeRange, 85, 5),
            "assignmentMetrics", generateTrendData(timeRange, 75, 8),
            "systemLoad", generateTrendData(timeRange, 50, 15),
            "errorRate", generateTrendData(timeRange, 2, 1),
            "responseTime", generateTrendData(timeRange, 200, 50)
        );
    }

    public Map<String, Object> getSystemHealth() {
        return Map.of(
            "database", Map.of("status", "HEALTHY", "responseTime", 23.4, "connections", 45),
            "apiServices", Map.of("status", "HEALTHY", "totalServices", 8, "healthyServices", 8),
            "notifications", Map.of("status", "WARNING", "queueSize", 150, "processingRate", 95.5),
            "storage", Map.of("status", "HEALTHY", "usagePercent", 67.8, "totalSpace", "500GB"),
            "cache", Map.of("status", "HEALTHY", "hitRate", 92.3, "memoryUsage", 45.2),
            "network", Map.of("status", "HEALTHY", "latency", 12.5, "bandwidth", "1Gbps")
        );
    }

    public Map<String, Object> getQuickStats() {
        return Map.of(
            "activeClasses", 42,
            "todayAttendanceRate", 87.5,
            "pendingSubmissions", 23,
            "systemUptime", 99.8,
            "onlineUsers", 156,
            "scheduledEvents", 8,
            "newNotifications", 12,
            "systemAlerts", 2
        );
    }

    private int generateStatByTimeRange(String timeRange, int min, int max) {
        return switch (timeRange) {
            case "7d" -> min + random.nextInt((max - min) / 4);
            case "30d" -> min + random.nextInt(max - min);
            case "90d" -> min + random.nextInt((max - min) * 2);
            case "1y" -> min + random.nextInt((max - min) * 8);
            default -> min + random.nextInt(max - min);
        };
    }

    private List<Map<String, Object>> generatePerformanceData(String timeRange) {
        int dataPoints = switch (timeRange) {
            case "7d" -> 7;
            case "30d" -> 30;
            case "90d" -> 90;
            case "1y" -> 365;
            default -> 30;
        };

        return java.util.stream.IntStream.range(0, dataPoints)
                .mapToObj(i -> Map.of(
                    "date", LocalDateTime.now().minusDays(dataPoints - i - 1).toString(),
                    "users", 100 + random.nextInt(50),
                    "attendance", 80 + random.nextInt(15),
                    "assignments", 20 + random.nextInt(30)
                ))
                .map(m -> (Map<String, Object>) m)
                .toList();
    }

    private List<Map<String, Object>> generateTrendData(String timeRange, int baseValue, int variance) {
        int dataPoints = switch (timeRange) {
            case "7d" -> 7;
            case "30d" -> 30;
            case "90d" -> 90;
            case "1y" -> 365;
            default -> 30;
        };

        return java.util.stream.IntStream.range(0, dataPoints)
                .mapToObj(i -> Map.of(
                    "date", LocalDateTime.now().minusDays(dataPoints - i - 1).toString(),
                    "value", baseValue + random.nextInt(variance * 2) - variance
                ))
                .map(m -> (Map<String, Object>) m)
                .toList();
    }
}