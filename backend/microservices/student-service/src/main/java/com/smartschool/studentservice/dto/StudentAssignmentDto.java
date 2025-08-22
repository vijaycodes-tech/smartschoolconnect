package com.smartschool.studentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentAssignmentDto {
    
    private Long id;
    private String title;
    private String subject;
    private LocalDate dueDate;
    private String status; // pending, submitted, graded
    private Integer maxMarks;
    private Integer obtainedMarks;
    private String description;
    private String teacherName;
    private String priority; // high, medium, low
}