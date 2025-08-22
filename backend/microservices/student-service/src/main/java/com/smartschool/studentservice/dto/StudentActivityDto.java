package com.smartschool.studentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentActivityDto {
    
    private String type;
    private String description;
    private String timestamp;
    private String status;
    private Integer score;
    private String subject;
    private String details;
}