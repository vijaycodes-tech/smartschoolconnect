package com.smartschool.studentservice.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "students")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId; // Reference to User service
    
    @NotBlank
    @Size(max = 20)
    private String studentId;

    @NotBlank
    @Size(max = 100)
    private String firstName;

    @NotBlank
    @Size(max = 100)
    private String lastName;

    @NotBlank
    @Size(max = 100)
    @Email
    private String email;

    @Size(max = 15)
    private String phoneNumber;

    @Size(max = 200)
    private String address;

    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Gender gender;

    private LocalDate admissionDate;

    @NotBlank
    @Size(max = 20)
    private String className;

    @NotBlank
    @Size(max = 10)
    private String section;

    @Size(max = 20)
    private String rollNumber;

    // Guardian Information
    @Size(max = 100)
    private String guardianName;

    @Size(max = 100)
    @Email
    private String guardianEmail;

    @Size(max = 15)
    private String guardianPhone;

    @Size(max = 200)
    private String guardianAddress;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private GuardianRelation guardianRelation;

    // Emergency Contact
    @Size(max = 100)
    private String emergencyContactName;

    @Size(max = 15)
    private String emergencyContactPhone;

    @Size(max = 200)
    private String emergencyContactAddress;

    private String profileImageUrl;

    @Column(columnDefinition = "TEXT")
    private String medicalInfo;

    @Column(columnDefinition = "TEXT")
    private String specialNeeds;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Status status = Status.ACTIVE;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public String getFullName() {
        return firstName + " " + lastName;
    }

    public enum Gender {
        MALE, FEMALE, OTHER
    }

    public enum Status {
        ACTIVE, INACTIVE, GRADUATED, TRANSFERRED, SUSPENDED
    }

    public enum GuardianRelation {
        FATHER, MOTHER, GUARDIAN, GRANDFATHER, GRANDMOTHER, UNCLE, AUNT, OTHER
    }
}