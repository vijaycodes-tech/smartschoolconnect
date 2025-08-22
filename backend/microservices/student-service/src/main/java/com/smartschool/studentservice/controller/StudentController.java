package com.smartschool.studentservice.controller;

import com.smartschool.studentservice.entity.Student;
import com.smartschool.studentservice.dto.StudentDto;
import com.smartschool.studentservice.service.StudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class StudentController {

    private final StudentService studentService;

    @GetMapping
    public ResponseEntity<List<StudentDto>> getAllActiveStudents() {
        List<StudentDto> students = studentService.getAllActiveStudents();
        return ResponseEntity.ok(students);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentDto> getStudentById(@PathVariable Long id) {
        StudentDto student = studentService.getStudentById(id);
        return ResponseEntity.ok(student);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<StudentDto> getStudentByUserId(@PathVariable Long userId) {
        StudentDto student = studentService.getStudentByUserId(userId);
        return ResponseEntity.ok(student);
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<StudentDto> getStudentByStudentId(@PathVariable String studentId) {
        StudentDto student = studentService.getStudentByStudentId(studentId);
        return ResponseEntity.ok(student);
    }

    @GetMapping("/class/{className}")
    public ResponseEntity<List<StudentDto>> getStudentsByClass(@PathVariable String className) {
        List<StudentDto> students = studentService.getStudentsByClass(className);
        return ResponseEntity.ok(students);
    }

    @GetMapping("/class/{className}/section/{section}")
    public ResponseEntity<List<StudentDto>> getStudentsByClassAndSection(@PathVariable String className,
                                                                        @PathVariable String section) {
        List<StudentDto> students = studentService.getStudentsByClassAndSection(className, section);
        return ResponseEntity.ok(students);
    }

    @GetMapping("/search")
    public ResponseEntity<List<StudentDto>> searchStudents(@RequestParam String query) {
        List<StudentDto> students = studentService.searchStudents(query);
        return ResponseEntity.ok(students);
    }

    @PostMapping
    public ResponseEntity<StudentDto> createStudent(@Valid @RequestBody StudentDto studentDto) {
        StudentDto createdStudent = studentService.createStudent(studentDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdStudent);
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentDto> updateStudent(@PathVariable Long id, 
                                                   @Valid @RequestBody StudentDto studentDto) {
        StudentDto updatedStudent = studentService.updateStudent(id, studentDto);
        return ResponseEntity.ok(updatedStudent);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<StudentDto> updateStudentStatus(@PathVariable Long id, 
                                                         @RequestParam Student.Status status) {
        StudentDto updatedStudent = studentService.updateStudentStatus(id, status);
        return ResponseEntity.ok(updatedStudent);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStudentStats() {
        Map<String, Object> stats = studentService.getStudentStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{studentId}/dashboard")
    public ResponseEntity<Map<String, Object>> getStudentDashboard(@PathVariable Long studentId) {
        Map<String, Object> dashboard = studentService.getStudentDashboard(studentId);
        return ResponseEntity.ok(dashboard);
    }

    @GetMapping("/{studentId}/assignments")
    public ResponseEntity<List<Map<String, Object>>> getStudentAssignments(@PathVariable Long studentId) {
        List<Map<String, Object>> assignments = studentService.getStudentAssignments(studentId);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/{studentId}/attendance")
    public ResponseEntity<Map<String, Object>> getStudentAttendance(@PathVariable Long studentId) {
        Map<String, Object> attendance = studentService.getStudentAttendance(studentId);
        return ResponseEntity.ok(attendance);
    }

    @GetMapping("/{studentId}/grades")
    public ResponseEntity<List<Map<String, Object>>> getStudentGrades(@PathVariable Long studentId) {
        List<Map<String, Object>> grades = studentService.getStudentGrades(studentId);
        return ResponseEntity.ok(grades);
    }

    @GetMapping("/{studentId}/performance")
    public ResponseEntity<Map<String, Object>> getStudentPerformance(@PathVariable Long studentId) {
        Map<String, Object> performance = studentService.getStudentPerformance(studentId);
        return ResponseEntity.ok(performance);
    }

    @GetMapping("/{studentId}/analytics")
    public ResponseEntity<Map<String, Object>> getStudentAnalytics(@PathVariable Long studentId) {
        Map<String, Object> analytics = studentService.getStudentAnalytics(studentId);
        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/{studentId}/schedule")
    public ResponseEntity<List<Map<String, Object>>> getStudentSchedule(@PathVariable Long studentId) {
        List<Map<String, Object>> schedule = studentService.getStudentSchedule(studentId);
        return ResponseEntity.ok(schedule);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}