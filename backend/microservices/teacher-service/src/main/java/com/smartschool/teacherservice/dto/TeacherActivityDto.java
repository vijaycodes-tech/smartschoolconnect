package com.smartschool.teacherservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TeacherActivityDto {
    
    private String type;
    private String description;
    private String timestamp;
    private String status;
    private String details;
    private String entityType;
    private Long entityId;
}