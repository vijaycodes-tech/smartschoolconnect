package com.smartschool.studentservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDashboardDto {
    
    // Student basic info
    private StudentDto student;
    
    // Dashboard statistics
    private Integer totalAssignments;
    private Integer pendingAssignments;
    private Integer completedAssignments;
    private Double attendancePercentage;
    private Double averageGrade;
    private Integer totalSubjects;
    
    // Recent activities
    private List<StudentActivityDto> recentActivities;
    
    // Performance trends
    private List<Map<String, Object>> performanceTrends;
    
    // Upcoming deadlines
    private List<Map<String, Object>> upcomingDeadlines;
}