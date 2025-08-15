package com.smartschool.teacherservice.dto;

import com.smartschool.teacherservice.entity.Teacher;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TeacherDto {
    private Long id;
    private Long userId;
    private String employeeId;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String address;
    private LocalDate dateOfBirth;
    private Teacher.Gender gender;
    private LocalDate joiningDate;
    private BigDecimal salary;
    private String qualification;
    private String specialization;
    private String bio;
    private String profileImageUrl;
    private List<String> subjects;
    private List<String> classesAssigned;
    private Integer experienceYears;
    private Teacher.Status status;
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
class CreateTeacherDto {
    private Long userId;
    private String employeeId;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String address;
    private LocalDate dateOfBirth;
    private Teacher.Gender gender;
    private LocalDate joiningDate;
    private BigDecimal salary;
    private String qualification;
    private String specialization;
    private String bio;
    private String profileImageUrl;
    private List<String> subjects;
    private List<String> classesAssigned;
    private Integer experienceYears;
}