package com.smartschool.adminservice.dto;

import com.smartschool.adminservice.entity.Admin;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDto {
    
    private Long id;
    
    @NotNull(message = "User ID is required")
    private Long userId;
    
    @NotBlank(message = "First name is required")
    private String firstName;
    
    @NotBlank(message = "Last name is required")
    private String lastName;
    
    @Email(message = "Valid email is required")
    @NotBlank(message = "Email is required")
    private String email;
    
    private String phoneNumber;
    private String employeeId;
    private String department;
    private String designation;
    private Admin.AccessLevel accessLevel;
    private Boolean isSuperAdmin;
    private Boolean isActive;
    private LocalDateTime lastLogin;
    private String permissions;
    private String profileImageUrl;
    private String address;
    private LocalDateTime dateOfJoining;
    private Double salary;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Additional response fields
    private String fullName;
    private Long totalLogins;
    private String status;
}