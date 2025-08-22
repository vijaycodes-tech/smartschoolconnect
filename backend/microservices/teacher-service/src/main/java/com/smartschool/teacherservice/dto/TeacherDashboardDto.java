package com.smartschool.teacherservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TeacherDashboardDto {
    
    // Teacher basic info
    private TeacherDto teacher;
    
    // Dashboard statistics
    private Integer totalClasses;
    private Integer totalSubjects;
    private Integer totalStudents;
    private Integer upcomingAssignments;
    private Integer pendingGrading;
    private Double attendanceRate;
    private Double averageGrade;
    
    // Recent activities
    private List<TeacherActivityDto> recentActivities;
    
    // Performance metrics
    private Map<String, Object> performanceMetrics;
    
    // Class statistics
    private List<Map<String, Object>> classStatistics;
}