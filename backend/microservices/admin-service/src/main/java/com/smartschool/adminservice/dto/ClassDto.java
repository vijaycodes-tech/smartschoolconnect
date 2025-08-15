package com.smartschool.adminservice.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClassDto {
    private Long id;
    private String className;
    private String section;
    private String grade;
    private Integer capacity;
    private Integer currentStrength;
    private Long classTeacherId;
    private String classTeacherName;
    private String room;
    private String academicYear;
    private List<String> subjects;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}