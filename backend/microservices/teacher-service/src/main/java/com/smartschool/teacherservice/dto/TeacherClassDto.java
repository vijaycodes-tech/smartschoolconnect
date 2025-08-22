package com.smartschool.teacherservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TeacherClassDto {
    
    private Long id;
    private String name;
    private String subject;
    private Integer totalStudents;
    private String section;
    private String schedule;
    private Double attendanceRate;
    private Double averageGrade;
    private String classRoom;
    private String timeSlot;
}