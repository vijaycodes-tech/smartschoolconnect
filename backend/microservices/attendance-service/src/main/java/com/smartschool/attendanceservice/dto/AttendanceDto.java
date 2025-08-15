package com.smartschool.attendanceservice.dto;

import com.smartschool.attendanceservice.entity.AttendanceRecord;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceDto {
    
    private Long id;
    
    @NotNull(message = "Student ID is required")
    private Long studentId;
    
    @NotNull(message = "Class ID is required")
    private Long classId;
    
    private Long subjectId;
    
    @NotNull(message = "Teacher ID is required")
    private Long teacherId;
    
    @NotNull(message = "Attendance date is required")
    private LocalDate attendanceDate;
    
    @NotNull(message = "Status is required")
    private AttendanceRecord.Status status;
    
    private LocalDateTime checkInTime;
    private LocalDateTime checkOutTime;
    
    @NotNull(message = "Marked by is required")
    private Long markedBy;
    
    private String remarks;
    private Boolean lateArrival;
    private Boolean earlyDeparture;
    private AttendanceRecord.SessionType sessionType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Additional fields for responses
    private String studentName;
    private String className;
    private String teacherName;
}