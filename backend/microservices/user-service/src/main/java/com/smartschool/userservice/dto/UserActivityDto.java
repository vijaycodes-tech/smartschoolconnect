package com.smartschool.userservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserActivityDto {
    
    private Long id;
    private String type;
    private String description;
    private LocalDateTime timestamp;
    private String status;
    private String details;
    private String entityType;
    private Long entityId;
}