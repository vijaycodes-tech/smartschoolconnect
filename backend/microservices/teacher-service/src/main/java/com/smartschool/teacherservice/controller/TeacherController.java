package com.smartschool.teacherservice.controller;

import com.smartschool.teacherservice.entity.Teacher;
import com.smartschool.teacherservice.dto.TeacherDto;
import com.smartschool.teacherservice.service.TeacherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teachers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping
    public ResponseEntity<List<TeacherDto>> getAllActiveTeachers() {
        List<TeacherDto> teachers = teacherService.getAllActiveTeachers();
        return ResponseEntity.ok(teachers);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TeacherDto> getTeacherById(@PathVariable Long id) {
        TeacherDto teacher = teacherService.getTeacherById(id);
        return ResponseEntity.ok(teacher);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<TeacherDto> getTeacherByUserId(@PathVariable Long userId) {
        TeacherDto teacher = teacherService.getTeacherByUserId(userId);
        return ResponseEntity.ok(teacher);
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<TeacherDto> getTeacherByEmployeeId(@PathVariable String employeeId) {
        TeacherDto teacher = teacherService.getTeacherByEmployeeId(employeeId);
        return ResponseEntity.ok(teacher);
    }

    @GetMapping("/subject/{subject}")
    public ResponseEntity<List<TeacherDto>> getTeachersBySubject(@PathVariable String subject) {
        List<TeacherDto> teachers = teacherService.getTeachersBySubject(subject);
        return ResponseEntity.ok(teachers);
    }

    @GetMapping("/class/{className}")
    public ResponseEntity<List<TeacherDto>> getTeachersByClass(@PathVariable String className) {
        List<TeacherDto> teachers = teacherService.getTeachersByClass(className);
        return ResponseEntity.ok(teachers);
    }

    @GetMapping("/search")
    public ResponseEntity<List<TeacherDto>> searchTeachers(@RequestParam String query) {
        List<TeacherDto> teachers = teacherService.searchTeachers(query);
        return ResponseEntity.ok(teachers);
    }

    @PostMapping
    public ResponseEntity<TeacherDto> createTeacher(@Valid @RequestBody TeacherDto teacherDto) {
        TeacherDto createdTeacher = teacherService.createTeacher(teacherDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdTeacher);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TeacherDto> updateTeacher(@PathVariable Long id, 
                                                   @Valid @RequestBody TeacherDto teacherDto) {
        TeacherDto updatedTeacher = teacherService.updateTeacher(id, teacherDto);
        return ResponseEntity.ok(updatedTeacher);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<TeacherDto> updateTeacherStatus(@PathVariable Long id, 
                                                         @RequestParam Teacher.Status status) {
        TeacherDto updatedTeacher = teacherService.updateTeacherStatus(id, status);
        return ResponseEntity.ok(updatedTeacher);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTeacher(@PathVariable Long id) {
        teacherService.deleteTeacher(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getTeacherStats() {
        Map<String, Object> stats = teacherService.getTeacherStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{teacherId}/dashboard")
    public ResponseEntity<Map<String, Object>> getTeacherDashboard(@PathVariable Long teacherId) {
        Map<String, Object> dashboard = teacherService.getTeacherDashboard(teacherId);
        return ResponseEntity.ok(dashboard);
    }

    @GetMapping("/{teacherId}/classes")
    public ResponseEntity<List<Map<String, Object>>> getTeacherClasses(@PathVariable Long teacherId) {
        List<Map<String, Object>> classes = teacherService.getTeacherClasses(teacherId);
        return ResponseEntity.ok(classes);
    }

    @GetMapping("/{teacherId}/performance")
    public ResponseEntity<Map<String, Object>> getTeacherPerformance(@PathVariable Long teacherId) {
        Map<String, Object> performance = teacherService.getTeacherPerformance(teacherId);
        return ResponseEntity.ok(performance);
    }

    @GetMapping("/{teacherId}/analytics")
    public ResponseEntity<Map<String, Object>> getTeacherAnalytics(@PathVariable Long teacherId) {
        Map<String, Object> analytics = teacherService.getTeacherAnalytics(teacherId);
        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/{teacherId}/activities")
    public ResponseEntity<List<Map<String, Object>>> getTeacherActivities(@PathVariable Long teacherId,
                                                                         @RequestParam(defaultValue = "10") int limit) {
        List<Map<String, Object>> activities = teacherService.getTeacherActivities(teacherId, limit);
        return ResponseEntity.ok(activities);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}