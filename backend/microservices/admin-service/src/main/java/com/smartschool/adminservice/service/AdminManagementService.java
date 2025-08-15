package com.smartschool.adminservice.service;

import com.smartschool.adminservice.dto.AdminDto;
import com.smartschool.adminservice.entity.Admin;
import com.smartschool.adminservice.entity.SystemLog;
import com.smartschool.adminservice.repository.AdminRepository;
import com.smartschool.adminservice.repository.SystemLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AdminManagementService {
    
    private final AdminRepository adminRepository;
    private final SystemLogRepository systemLogRepository;
    
    public List<AdminDto> getAllAdmins() {
        return adminRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public AdminDto getAdminById(Long id) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found with id: " + id));
        return convertToDto(admin);
    }
    
    public AdminDto getAdminByUserId(Long userId) {
        Admin admin = adminRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Admin not found with user id: " + userId));
        return convertToDto(admin);
    }
    
    public AdminDto createAdmin(AdminDto adminDto) {
        // Check if admin already exists for this user
        adminRepository.findByUserId(adminDto.getUserId())
                .ifPresent(existing -> {
                    throw new RuntimeException("Admin profile already exists for user id: " + adminDto.getUserId());
                });
        
        Admin admin = Admin.builder()
                .userId(adminDto.getUserId())
                .firstName(adminDto.getFirstName())
                .lastName(adminDto.getLastName())
                .email(adminDto.getEmail())
                .phoneNumber(adminDto.getPhoneNumber())
                .employeeId(adminDto.getEmployeeId())
                .department(adminDto.getDepartment())
                .designation(adminDto.getDesignation())
                .accessLevel(adminDto.getAccessLevel() != null ? adminDto.getAccessLevel() : Admin.AccessLevel.ADMIN)
                .isSuperAdmin(adminDto.getIsSuperAdmin() != null ? adminDto.getIsSuperAdmin() : false)
                .isActive(true)
                .permissions(adminDto.getPermissions())
                .profileImageUrl(adminDto.getProfileImageUrl())
                .address(adminDto.getAddress())
                .dateOfJoining(adminDto.getDateOfJoining() != null ? adminDto.getDateOfJoining() : LocalDateTime.now())
                .salary(adminDto.getSalary())
                .build();
        
        Admin savedAdmin = adminRepository.save(admin);
        
        // Log the admin creation
        logAdminAction(savedAdmin.getId(), "ADMIN_CREATED", "Admin profile created", savedAdmin.getId());
        
        return convertToDto(savedAdmin);
    }
    
    public AdminDto updateAdmin(Long id, AdminDto adminDto) {
        Admin existingAdmin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found with id: " + id));
        
        existingAdmin.setFirstName(adminDto.getFirstName());
        existingAdmin.setLastName(adminDto.getLastName());
        existingAdmin.setEmail(adminDto.getEmail());
        existingAdmin.setPhoneNumber(adminDto.getPhoneNumber());
        existingAdmin.setDepartment(adminDto.getDepartment());
        existingAdmin.setDesignation(adminDto.getDesignation());
        existingAdmin.setAccessLevel(adminDto.getAccessLevel());
        existingAdmin.setPermissions(adminDto.getPermissions());
        existingAdmin.setProfileImageUrl(adminDto.getProfileImageUrl());
        existingAdmin.setAddress(adminDto.getAddress());
        existingAdmin.setSalary(adminDto.getSalary());
        
        Admin updatedAdmin = adminRepository.save(existingAdmin);
        
        // Log the admin update
        logAdminAction(updatedAdmin.getId(), "ADMIN_UPDATED", "Admin profile updated", updatedAdmin.getId());
        
        return convertToDto(updatedAdmin);
    }
    
    public void toggleAdminStatus(Long id) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found with id: " + id));
        
        admin.setIsActive(!admin.getIsActive());
        adminRepository.save(admin);
        
        // Log the status change
        logAdminAction(admin.getId(), "ADMIN_STATUS_CHANGED", 
                      "Admin status changed to " + (admin.getIsActive() ? "active" : "inactive"), admin.getId());
    }
    
    public void updateLastLogin(Long userId) {
        adminRepository.findByUserId(userId)
                .ifPresent(admin -> {
                    admin.setLastLogin(LocalDateTime.now());
                    adminRepository.save(admin);
                });
    }
    
    public Map<String, Object> getAdminStats() {
        long totalAdmins = adminRepository.count();
        long activeAdmins = adminRepository.countActiveAdmins();
        long superAdmins = adminRepository.countSuperAdmins();
        
        return Map.of(
            "totalAdmins", totalAdmins,
            "activeAdmins", activeAdmins,
            "inactiveAdmins", totalAdmins - activeAdmins,
            "superAdmins", superAdmins,
            "departmentDistribution", getDepartmentDistribution(),
            "recentLogins", getRecentLoginCount()
        );
    }
    
    public List<AdminDto> searchAdmins(String query) {
        return adminRepository.searchAdminsByName(query)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    private Map<String, Long> getDepartmentDistribution() {
        List<Admin> admins = adminRepository.findAll();
        return admins.stream()
                .collect(Collectors.groupingBy(
                    admin -> admin.getDepartment() != null ? admin.getDepartment() : "Not Assigned",
                    Collectors.counting()
                ));
    }
    
    private long getRecentLoginCount() {
        LocalDateTime twentyFourHoursAgo = LocalDateTime.now().minusDays(1);
        return adminRepository.findByLastLoginBetween(twentyFourHoursAgo, LocalDateTime.now()).size();
    }
    
    private void logAdminAction(Long adminId, String action, String description, Long entityId) {
        SystemLog log = SystemLog.builder()
                .adminId(adminId)
                .action(action)
                .entityType("ADMIN")
                .entityId(entityId)
                .description(description)
                .logLevel(SystemLog.LogLevel.INFO)
                .build();
        
        systemLogRepository.save(log);
    }
    
    private AdminDto convertToDto(Admin admin) {
        return AdminDto.builder()
                .id(admin.getId())
                .userId(admin.getUserId())
                .firstName(admin.getFirstName())
                .lastName(admin.getLastName())
                .email(admin.getEmail())
                .phoneNumber(admin.getPhoneNumber())
                .employeeId(admin.getEmployeeId())
                .department(admin.getDepartment())
                .designation(admin.getDesignation())
                .accessLevel(admin.getAccessLevel())
                .isSuperAdmin(admin.getIsSuperAdmin())
                .isActive(admin.getIsActive())
                .lastLogin(admin.getLastLogin())
                .permissions(admin.getPermissions())
                .profileImageUrl(admin.getProfileImageUrl())
                .address(admin.getAddress())
                .dateOfJoining(admin.getDateOfJoining())
                .salary(admin.getSalary())
                .createdAt(admin.getCreatedAt())
                .updatedAt(admin.getUpdatedAt())
                .fullName(admin.getFirstName() + " " + admin.getLastName())
                .status(admin.getIsActive() ? "Active" : "Inactive")
                .build();
    }
}