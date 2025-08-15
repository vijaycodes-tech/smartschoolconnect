package com.smartschool.userservice.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import jakarta.validation.constraints.Email;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateDto {
    
    private String firstName;
    private String lastName;
    
    @Email(message = "Valid email is required")
    private String email;
    
    private String phoneNumber;
    private String profileImageUrl;
}