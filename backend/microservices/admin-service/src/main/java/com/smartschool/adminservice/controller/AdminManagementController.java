package com.smartschool.adminservice.controller;

import com.smartschool.adminservice.dto.AdminDto;
import com.smartschool.adminservice.service.AdminManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/management")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminManagementController {

    private final AdminManagementService adminManagementService;

    @GetMapping("/admins")
    public ResponseEntity<List<AdminDto>> getAllAdmins() {
        List<AdminDto> admins = adminManagementService.getAllAdmins();
        return ResponseEntity.ok(admins);
    }

    @GetMapping("/admins/{id}")
    public ResponseEntity<AdminDto> getAdminById(@PathVariable Long id) {
        AdminDto admin = adminManagementService.getAdminById(id);
        return ResponseEntity.ok(admin);
    }

    @GetMapping("/admins/user/{userId}")
    public ResponseEntity<AdminDto> getAdminByUserId(@PathVariable Long userId) {
        AdminDto admin = adminManagementService.getAdminByUserId(userId);
        return ResponseEntity.ok(admin);
    }

    @PostMapping("/admins")
    public ResponseEntity<AdminDto> createAdmin(@Valid @RequestBody AdminDto adminDto) {
        AdminDto createdAdmin = adminManagementService.createAdmin(adminDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdAdmin);
    }

    @PutMapping("/admins/{id}")
    public ResponseEntity<AdminDto> updateAdmin(@PathVariable Long id, 
                                               @Valid @RequestBody AdminDto adminDto) {
        AdminDto updatedAdmin = adminManagementService.updateAdmin(id, adminDto);
        return ResponseEntity.ok(updatedAdmin);
    }

    @PutMapping("/admins/{id}/toggle-status")
    public ResponseEntity<Void> toggleAdminStatus(@PathVariable Long id) {
        adminManagementService.toggleAdminStatus(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/admins/user/{userId}/last-login")
    public ResponseEntity<Void> updateLastLogin(@PathVariable Long userId) {
        adminManagementService.updateLastLogin(userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/admins/search")
    public ResponseEntity<List<AdminDto>> searchAdmins(@RequestParam String query) {
        List<AdminDto> admins = adminManagementService.searchAdmins(query);
        return ResponseEntity.ok(admins);
    }

    @GetMapping("/stats/admins")
    public ResponseEntity<Map<String, Object>> getAdminStats() {
        Map<String, Object> stats = adminManagementService.getAdminStats();
        return ResponseEntity.ok(stats);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}