package com.smartschool.adminservice.controller;

import com.smartschool.adminservice.client.UserServiceClient;
import com.smartschool.adminservice.service.AdminUserManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminUserManagementController {

    private final UserServiceClient userServiceClient;
    private final AdminUserManagementService adminUserManagementService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> users = userServiceClient.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getUserStats() {
        Map<String, Object> stats = userServiceClient.getUserStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getUserById(@PathVariable Long id) {
        Map<String, Object> user = userServiceClient.getUserById(id);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<Map<String, Object>> updateUserRole(@PathVariable Long id, 
                                                            @RequestParam String role) {
        Map<String, Object> updatedUser = userServiceClient.updateUserRole(id, role);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> toggleUserStatus(@PathVariable Long id) {
        Map<String, Object> updatedUser = userServiceClient.toggleUserStatus(id);
        return ResponseEntity.ok(updatedUser);
    }

    @GetMapping("/audit-log")
    public ResponseEntity<Map<String, Object>> getUserAuditLog(
            @RequestParam(defaultValue = "30") int days) {
        Map<String, Object> auditLog = adminUserManagementService.getUserAuditLog(days);
        return ResponseEntity.ok(auditLog);
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getUserAnalytics() {
        Map<String, Object> analytics = adminUserManagementService.getUserAnalytics();
        return ResponseEntity.ok(analytics);
    }
}