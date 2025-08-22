package com.smartschool.studentservice.service;

import com.smartschool.studentservice.entity.Student;
import com.smartschool.studentservice.dto.StudentDto;
import com.smartschool.studentservice.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;

    @Transactional(readOnly = true)
    public List<StudentDto> getAllActiveStudents() {
        return studentRepository.findActiveStudents()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StudentDto getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
        return convertToDto(student);
    }

    @Transactional(readOnly = true)
    public StudentDto getStudentByUserId(Long userId) {
        Student student = studentRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Student not found with user id: " + userId));
        return convertToDto(student);
    }

    @Transactional(readOnly = true)
    public StudentDto getStudentByStudentId(String studentId) {
        Student student = studentRepository.findByStudentId(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found with student id: " + studentId));
        return convertToDto(student);
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getStudentsByClass(String className) {
        return studentRepository.findActiveStudentsByClass(className)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentDto> getStudentsByClassAndSection(String className, String section) {
        return studentRepository.findActiveStudentsByClassAndSection(className, section)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<StudentDto> searchStudents(String query) {
        return studentRepository.searchActiveStudents(query)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public StudentDto createStudent(StudentDto studentDto) {
        // Check if student already exists
        if (studentRepository.existsByStudentId(studentDto.getStudentId())) {
            throw new RuntimeException("Student with student ID already exists: " + studentDto.getStudentId());
        }
        if (studentRepository.existsByUserId(studentDto.getUserId())) {
            throw new RuntimeException("Student with user ID already exists: " + studentDto.getUserId());
        }

        Student student = Student.builder()
                .userId(studentDto.getUserId())
                .studentId(studentDto.getStudentId())
                .firstName(studentDto.getFirstName())
                .lastName(studentDto.getLastName())
                .email(studentDto.getEmail())
                .phoneNumber(studentDto.getPhoneNumber())
                .address(studentDto.getAddress())
                .dateOfBirth(studentDto.getDateOfBirth())
                .gender(studentDto.getGender())
                .admissionDate(studentDto.getAdmissionDate())
                .className(studentDto.getClassName())
                .section(studentDto.getSection())
                .rollNumber(studentDto.getRollNumber())
                .guardianName(studentDto.getGuardianName())
                .guardianEmail(studentDto.getGuardianEmail())
                .guardianPhone(studentDto.getGuardianPhone())
                .guardianAddress(studentDto.getGuardianAddress())
                .guardianRelation(studentDto.getGuardianRelation())
                .emergencyContactName(studentDto.getEmergencyContactName())
                .emergencyContactPhone(studentDto.getEmergencyContactPhone())
                .emergencyContactAddress(studentDto.getEmergencyContactAddress())
                .profileImageUrl(studentDto.getProfileImageUrl())
                .medicalInfo(studentDto.getMedicalInfo())
                .specialNeeds(studentDto.getSpecialNeeds())
                .status(Student.Status.ACTIVE)
                .build();

        Student savedStudent = studentRepository.save(student);
        return convertToDto(savedStudent);
    }

    public StudentDto updateStudent(Long id, StudentDto studentDto) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));

        student.setFirstName(studentDto.getFirstName());
        student.setLastName(studentDto.getLastName());
        student.setEmail(studentDto.getEmail());
        student.setPhoneNumber(studentDto.getPhoneNumber());
        student.setAddress(studentDto.getAddress());
        student.setDateOfBirth(studentDto.getDateOfBirth());
        student.setGender(studentDto.getGender());
        student.setClassName(studentDto.getClassName());
        student.setSection(studentDto.getSection());
        student.setRollNumber(studentDto.getRollNumber());
        student.setGuardianName(studentDto.getGuardianName());
        student.setGuardianEmail(studentDto.getGuardianEmail());
        student.setGuardianPhone(studentDto.getGuardianPhone());
        student.setGuardianAddress(studentDto.getGuardianAddress());
        student.setGuardianRelation(studentDto.getGuardianRelation());
        student.setEmergencyContactName(studentDto.getEmergencyContactName());
        student.setEmergencyContactPhone(studentDto.getEmergencyContactPhone());
        student.setEmergencyContactAddress(studentDto.getEmergencyContactAddress());
        student.setProfileImageUrl(studentDto.getProfileImageUrl());
        student.setMedicalInfo(studentDto.getMedicalInfo());
        student.setSpecialNeeds(studentDto.getSpecialNeeds());

        Student savedStudent = studentRepository.save(student);
        return convertToDto(savedStudent);
    }

    public StudentDto updateStudentStatus(Long id, Student.Status status) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));

        student.setStatus(status);
        Student savedStudent = studentRepository.save(student);
        return convertToDto(savedStudent);
    }

    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
        student.setStatus(Student.Status.INACTIVE);
        studentRepository.save(student);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStudentStats() {
        long totalStudents = studentRepository.count();
        long activeStudents = studentRepository.countActiveStudents();
        long inactiveStudents = studentRepository.countByStatus(Student.Status.INACTIVE);
        long graduatedStudents = studentRepository.countByStatus(Student.Status.GRADUATED);
        
        List<Object[]> classStats = studentRepository.getStudentCountByClass();
        Map<String, Long> studentsByClass = classStats.stream()
                .collect(Collectors.toMap(
                    record -> (String) record[0],
                    record -> (Long) record[1]
                ));

        return Map.of(
            "totalStudents", totalStudents,
            "activeStudents", activeStudents,
            "inactiveStudents", inactiveStudents,
            "graduatedStudents", graduatedStudents,
            "studentsByClass", studentsByClass
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStudentDashboard(Long studentId) {
        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Student not found with id: " + studentId));
        
        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("student", convertToDto(student));
        dashboard.put("className", student.getClassName());
        dashboard.put("section", student.getSection());
        dashboard.put("rollNumber", student.getRollNumber());
        dashboard.put("activeStatus", student.getStatus() == Student.Status.ACTIVE);
        
        // Dashboard stats
        dashboard.put("totalAssignments", 24);
        dashboard.put("pendingAssignments", 5);
        dashboard.put("completedAssignments", 19);
        dashboard.put("attendancePercentage", 92.5);
        dashboard.put("averageGrade", 87.3);
        dashboard.put("totalSubjects", 6);
        
        // Recent activities
        List<Map<String, Object>> recentActivities = List.of(
            Map.of("type", "assignment", "description", "Math Quiz 1 submitted", "timestamp", "1 hour ago", "status", "completed"),
            Map.of("type", "grade", "description", "Physics Test graded - A+", "timestamp", "2 days ago", "score", 95),
            Map.of("type", "attendance", "description", "Present in all classes today", "timestamp", "Today", "status", "present")
        );
        dashboard.put("recentActivities", recentActivities);
        
        return dashboard;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getStudentAssignments(Long studentId) {
        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Student not found with id: " + studentId));
        
        // Integrate with assignment service
        return List.of(
            Map.of("id", 1, "title", "Math Quiz 1", "subject", "Mathematics", "dueDate", "2025-08-25", "status", "pending", "maxMarks", 50),
            Map.of("id", 2, "title", "Physics Lab Report", "subject", "Physics", "dueDate", "2025-08-30", "status", "submitted", "maxMarks", 30, "obtainedMarks", 28),
            Map.of("id", 3, "title", "English Essay", "subject", "English", "dueDate", "2025-08-22", "status", "graded", "maxMarks", 40, "obtainedMarks", 36)
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStudentAttendance(Long studentId) {
        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Student not found with id: " + studentId));
        
        Map<String, Object> attendance = new HashMap<>();
        attendance.put("overallPercentage", 92.5);
        attendance.put("totalDays", 160);
        attendance.put("presentDays", 148);
        attendance.put("absentDays", 12);
        
        // Monthly attendance
        List<Map<String, Object>> monthlyData = List.of(
            Map.of("month", "January", "percentage", 95.0, "present", 19, "absent", 1),
            Map.of("month", "February", "percentage", 90.0, "present", 18, "absent", 2),
            Map.of("month", "March", "percentage", 92.5, "present", 19, "absent", 1)
        );
        attendance.put("monthlyAttendance", monthlyData);
        
        return attendance;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getStudentGrades(Long studentId) {
        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Student not found with id: " + studentId));
        
        // Integrate with grading service
        return List.of(
            Map.of("subject", "Mathematics", "grade", "A+", "percentage", 92, "totalMarks", 100, "obtainedMarks", 92),
            Map.of("subject", "Physics", "grade", "A", "percentage", 88, "totalMarks", 100, "obtainedMarks", 88),
            Map.of("subject", "Chemistry", "grade", "A", "percentage", 85, "totalMarks", 100, "obtainedMarks", 85),
            Map.of("subject", "English", "grade", "B+", "percentage", 82, "totalMarks", 100, "obtainedMarks", 82),
            Map.of("subject", "History", "grade", "A", "percentage", 89, "totalMarks", 100, "obtainedMarks", 89)
        );
    }

    private StudentDto convertToDto(Student student) {
        return StudentDto.builder()
                .id(student.getId())
                .userId(student.getUserId())
                .studentId(student.getStudentId())
                .firstName(student.getFirstName())
                .lastName(student.getLastName())
                .email(student.getEmail())
                .phoneNumber(student.getPhoneNumber())
                .address(student.getAddress())
                .dateOfBirth(student.getDateOfBirth())
                .gender(student.getGender())
                .admissionDate(student.getAdmissionDate())
                .className(student.getClassName())
                .section(student.getSection())
                .rollNumber(student.getRollNumber())
                .guardianName(student.getGuardianName())
                .guardianEmail(student.getGuardianEmail())
                .guardianPhone(student.getGuardianPhone())
                .guardianAddress(student.getGuardianAddress())
                .guardianRelation(student.getGuardianRelation())
                .emergencyContactName(student.getEmergencyContactName())
                .emergencyContactPhone(student.getEmergencyContactPhone())
                .emergencyContactAddress(student.getEmergencyContactAddress())
                .profileImageUrl(student.getProfileImageUrl())
                .medicalInfo(student.getMedicalInfo())
                .specialNeeds(student.getSpecialNeeds())
                .status(student.getStatus())
                .createdAt(student.getCreatedAt())
                .updatedAt(student.getUpdatedAt())
                .build();
    }
}