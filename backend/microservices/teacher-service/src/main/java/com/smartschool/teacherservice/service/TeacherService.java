package com.smartschool.teacherservice.service;

import com.smartschool.teacherservice.entity.Teacher;
import com.smartschool.teacherservice.dto.TeacherDto;
import com.smartschool.teacherservice.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TeacherService {

    private final TeacherRepository teacherRepository;

    @Transactional(readOnly = true)
    public List<TeacherDto> getAllActiveTeachers() {
        return teacherRepository.findActiveTeachers()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TeacherDto getTeacherById(Long id) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));
        return convertToDto(teacher);
    }

    @Transactional(readOnly = true)
    public TeacherDto getTeacherByUserId(Long userId) {
        Teacher teacher = teacherRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Teacher not found with user id: " + userId));
        return convertToDto(teacher);
    }

    @Transactional(readOnly = true)
    public TeacherDto getTeacherByEmployeeId(String employeeId) {
        Teacher teacher = teacherRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Teacher not found with employee id: " + employeeId));
        return convertToDto(teacher);
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> getTeachersBySubject(String subject) {
        return teacherRepository.findActiveTeachersBySubject(subject)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> getTeachersByClass(String className) {
        return teacherRepository.findActiveTeachersByClass(className)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> searchTeachers(String query) {
        return teacherRepository.searchActiveTeachers(query)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public TeacherDto createTeacher(TeacherDto teacherDto) {
        // Check if teacher already exists
        if (teacherRepository.existsByEmployeeId(teacherDto.getEmployeeId())) {
            throw new RuntimeException("Teacher with employee ID already exists: " + teacherDto.getEmployeeId());
        }
        if (teacherRepository.existsByUserId(teacherDto.getUserId())) {
            throw new RuntimeException("Teacher with user ID already exists: " + teacherDto.getUserId());
        }

        Teacher teacher = Teacher.builder()
                .userId(teacherDto.getUserId())
                .employeeId(teacherDto.getEmployeeId())
                .firstName(teacherDto.getFirstName())
                .lastName(teacherDto.getLastName())
                .email(teacherDto.getEmail())
                .phoneNumber(teacherDto.getPhoneNumber())
                .address(teacherDto.getAddress())
                .dateOfBirth(teacherDto.getDateOfBirth())
                .gender(teacherDto.getGender())
                .joiningDate(teacherDto.getJoiningDate())
                .salary(teacherDto.getSalary())
                .qualification(teacherDto.getQualification())
                .specialization(teacherDto.getSpecialization())
                .bio(teacherDto.getBio())
                .profileImageUrl(teacherDto.getProfileImageUrl())
                .subjects(teacherDto.getSubjects())
                .classesAssigned(teacherDto.getClassesAssigned())
                .experienceYears(teacherDto.getExperienceYears())
                .status(Teacher.Status.ACTIVE)
                .build();

        Teacher savedTeacher = teacherRepository.save(teacher);
        return convertToDto(savedTeacher);
    }

    public TeacherDto updateTeacher(Long id, TeacherDto teacherDto) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));

        teacher.setFirstName(teacherDto.getFirstName());
        teacher.setLastName(teacherDto.getLastName());
        teacher.setEmail(teacherDto.getEmail());
        teacher.setPhoneNumber(teacherDto.getPhoneNumber());
        teacher.setAddress(teacherDto.getAddress());
        teacher.setDateOfBirth(teacherDto.getDateOfBirth());
        teacher.setGender(teacherDto.getGender());
        teacher.setSalary(teacherDto.getSalary());
        teacher.setQualification(teacherDto.getQualification());
        teacher.setSpecialization(teacherDto.getSpecialization());
        teacher.setBio(teacherDto.getBio());
        teacher.setProfileImageUrl(teacherDto.getProfileImageUrl());
        teacher.setSubjects(teacherDto.getSubjects());
        teacher.setClassesAssigned(teacherDto.getClassesAssigned());
        teacher.setExperienceYears(teacherDto.getExperienceYears());

        Teacher savedTeacher = teacherRepository.save(teacher);
        return convertToDto(savedTeacher);
    }

    public TeacherDto updateTeacherStatus(Long id, Teacher.Status status) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));

        teacher.setStatus(status);
        Teacher savedTeacher = teacherRepository.save(teacher);
        return convertToDto(savedTeacher);
    }

    public void deleteTeacher(Long id) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));
        teacher.setStatus(Teacher.Status.INACTIVE);
        teacherRepository.save(teacher);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTeacherStats() {
        long totalTeachers = teacherRepository.count();
        long activeTeachers = teacherRepository.countActiveTeachers();
        long inactiveTeachers = teacherRepository.countByStatus(Teacher.Status.INACTIVE);
        long onLeaveTeachers = teacherRepository.countByStatus(Teacher.Status.ON_LEAVE);

        return Map.of(
            "totalTeachers", totalTeachers,
            "activeTeachers", activeTeachers,
            "inactiveTeachers", inactiveTeachers,
            "onLeaveTeachers", onLeaveTeachers
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTeacherDashboard(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
            .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + teacherId));
        
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("teacher", convertToDto(teacher));
        dashboard.put("totalClasses", teacher.getClassesAssigned() != null ? teacher.getClassesAssigned().size() : 0);
        dashboard.put("totalSubjects", teacher.getSubjects() != null ? teacher.getSubjects().size() : 0);
        dashboard.put("experienceYears", teacher.getExperienceYears());
        dashboard.put("activeStatus", teacher.getStatus() == Teacher.Status.ACTIVE);
        
        // Dashboard stats - integrate with actual services
        dashboard.put("totalStudents", 150);
        dashboard.put("upcomingAssignments", 8);
        dashboard.put("pendingGrading", 23);
        dashboard.put("attendanceRate", 94.2);
        dashboard.put("averageGrade", 85.7);
        
        // Recent activities
        List<Map<String, Object>> recentActivities = List.of(
            Map.of("type", "assignment", "description", "Math Quiz 1 assigned to Class 10A", "timestamp", "2 hours ago"),
            Map.of("type", "grading", "description", "Physics Test graded for 25 students", "timestamp", "1 day ago"),
            Map.of("type", "attendance", "description", "Attendance marked for Class 9B", "timestamp", "2 days ago")
        );
        dashboard.put("recentActivities", recentActivities);
        
        return dashboard;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getTeacherClasses(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
            .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + teacherId));
        
        // Integrate with actual class service
        return List.of(
            Map.of("id", 1, "name", "10th Standard", "subject", "Mathematics", "totalStudents", 35, "section", "A"),
            Map.of("id", 2, "name", "9th Standard", "subject", "Physics", "totalStudents", 40, "section", "B"),
            Map.of("id", 3, "name", "11th Standard", "subject", "Mathematics", "totalStudents", 28, "section", "A")
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTeacherPerformance(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
            .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + teacherId));
        
        Map<String, Object> performance = new HashMap<>();
        performance.put("overallRating", 4.6);
        performance.put("studentFeedback", 4.5);
        performance.put("punctuality", 4.8);
        performance.put("classManagement", 4.4);
        performance.put("subjectKnowledge", 4.9);
        
        // Monthly performance data
        List<Map<String, Object>> monthlyData = List.of(
            Map.of("month", "January", "rating", 4.5, "assignments", 12, "attendance", 95.2),
            Map.of("month", "February", "rating", 4.6, "assignments", 14, "attendance", 94.8),
            Map.of("month", "March", "rating", 4.7, "assignments", 16, "attendance", 96.1)
        );
        performance.put("monthlyPerformance", monthlyData);
        
        return performance;
    }

    private TeacherDto convertToDto(Teacher teacher) {
        return TeacherDto.builder()
                .id(teacher.getId())
                .userId(teacher.getUserId())
                .employeeId(teacher.getEmployeeId())
                .firstName(teacher.getFirstName())
                .lastName(teacher.getLastName())
                .email(teacher.getEmail())
                .phoneNumber(teacher.getPhoneNumber())
                .address(teacher.getAddress())
                .dateOfBirth(teacher.getDateOfBirth())
                .gender(teacher.getGender())
                .joiningDate(teacher.getJoiningDate())
                .salary(teacher.getSalary())
                .qualification(teacher.getQualification())
                .specialization(teacher.getSpecialization())
                .bio(teacher.getBio())
                .profileImageUrl(teacher.getProfileImageUrl())
                .subjects(teacher.getSubjects())
                .classesAssigned(teacher.getClassesAssigned())
                .experienceYears(teacher.getExperienceYears())
                .status(teacher.getStatus())
                .createdAt(teacher.getCreatedAt())
                .updatedAt(teacher.getUpdatedAt())
                .build();
    }
}