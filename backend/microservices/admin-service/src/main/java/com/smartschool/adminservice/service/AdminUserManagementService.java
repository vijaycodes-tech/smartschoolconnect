package com.smartschool.adminservice.service;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class AdminUserManagementService {

    public Map<String, Object> getUserAuditLog(int days) {
        // Sample audit log data
        List<Map<String, Object>> auditEntries = List.of(
            Map.of(
                "id", 1,
                "action", "USER_CREATED",
                "userId", 123,
                "userName", "John Doe",
                "adminId", 1,
                "adminName", "Admin User",
                "timestamp", LocalDateTime.now().minusHours(2),
                "details", "New student account created"
            ),
            Map.of(
                "id", 2,
                "action", "ROLE_UPDATED",
                "userId", 124,
                "userName", "Jane Smith", 
                "adminId", 1,
                "adminName", "Admin User",
                "timestamp", LocalDateTime.now().minusHours(5),
                "details", "Role changed from STUDENT to TEACHER"
            ),
            Map.of(
                "id", 3,
                "action", "STATUS_DISABLED",
                "userId", 125,
                "userName", "Mike Johnson",
                "adminId", 1,
                "adminName", "Admin User",
                "timestamp", LocalDateTime.now().minusHours(8),
                "details", "User account disabled due to policy violation"
            )
        );

        return Map.of(
            "auditEntries", auditEntries,
            "totalEntries", auditEntries.size(),
            "timeRange", days + " days",
            "lastUpdated", LocalDateTime.now()
        );
    }

    public Map<String, Object> getUserAnalytics() {
        return Map.of(
            "registrationTrends", Map.of(
                "thisMonth", 45,
                "lastMonth", 38,
                "growthRate", 18.4
            ),
            "userActivity", Map.of(
                "dailyActiveUsers", 156,
                "weeklyActiveUsers", 342,
                "monthlyActiveUsers", 567
            ),
            "roleDistribution", Map.of(
                "ADMIN", 5,
                "TEACHER", 25,
                "STUDENT", 450,
                "PARENT", 380
            ),
            "loginStats", Map.of(
                "todayLogins", 89,
                "avgSessionDuration", "24 minutes",
                "mostActiveHour", "10:00 AM"
            ),
            "geographicData", Map.of(
                "topRegions", List.of("North Campus", "South Campus", "East Wing"),
                "deviceTypes", Map.of("Mobile", 65, "Desktop", 30, "Tablet", 5)
            )
        );
    }
}