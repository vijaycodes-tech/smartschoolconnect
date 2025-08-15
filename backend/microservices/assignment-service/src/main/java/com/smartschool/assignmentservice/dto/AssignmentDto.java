package com.smartschool.assignmentservice.dto;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.smartschool.assignmentservice.entity.Assignment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignmentDto {
    
    private Long id;
    
    @NotBlank(message = "Title is required")
    private String title;
    
    private String description;
    
    @NotNull(message = "Subject ID is required")
    private Long subjectId;
    
    @NotNull(message = "Teacher ID is required")
    private Long teacherId;
    
    @NotNull(message = "Class ID is required")
    private Long classId;
    
    @NotNull(message = "Due date is required")
    @Future(message = "Due date must be in the future")
    private LocalDateTime dueDate;
    
    @Min(value = 1, message = "Total marks must be greater than 0")
    private Integer totalMarks;
    
    private Assignment.Priority priority;
    private Assignment.Status status;
    private String submissionFormat;
    private Boolean allowLateSubmission;
    private String instructions;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Additional fields for responses
    private Long totalSubmissions;
    private Long gradedSubmissions;
    private String teacherName;
    private String className;
    private String subjectName;
}