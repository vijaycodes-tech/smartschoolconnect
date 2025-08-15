package com.smartschool.studentservice.dto;

import com.smartschool.studentservice.entity.Student;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDto {
    private Long id;
    private Long userId;
    private String studentId;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String address;
    private LocalDate dateOfBirth;
    private Student.Gender gender;
    private LocalDate admissionDate;
    private String className;
    private String section;
    private String rollNumber;
    
    // Guardian Information
    private String guardianName;
    private String guardianEmail;
    private String guardianPhone;
    private String guardianAddress;
    private Student.GuardianRelation guardianRelation;
    
    // Emergency Contact
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String emergencyContactAddress;
    
    private String profileImageUrl;
    private String medicalInfo;
    private String specialNeeds;
    private Student.Status status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public String getFullName() {
        return firstName + " " + lastName;
    }
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
class CreateStudentDto {
    private Long userId;
    private String studentId;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String address;
    private LocalDate dateOfBirth;
    private Student.Gender gender;
    private LocalDate admissionDate;
    private String className;
    private String section;
    private String rollNumber;
    
    // Guardian Information
    private String guardianName;
    private String guardianEmail;
    private String guardianPhone;
    private String guardianAddress;
    private Student.GuardianRelation guardianRelation;
    
    // Emergency Contact
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String emergencyContactAddress;
    
    private String profileImageUrl;
    private String medicalInfo;
    private String specialNeeds;
}