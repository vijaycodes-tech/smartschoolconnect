package com.smartschool.assignmentservice.controller;

import com.smartschool.assignmentservice.dto.AssignmentDto;
import com.smartschool.assignmentservice.service.AssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AssignmentController {

    private final AssignmentService assignmentService;

    @GetMapping
    public ResponseEntity<List<AssignmentDto>> getAllAssignments() {
        List<AssignmentDto> assignments = assignmentService.getAllAssignments();
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AssignmentDto> getAssignmentById(@PathVariable Long id) {
        AssignmentDto assignment = assignmentService.getAssignmentById(id);
        return ResponseEntity.ok(assignment);
    }

    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<List<AssignmentDto>> getAssignmentsByTeacher(@PathVariable Long teacherId) {
        List<AssignmentDto> assignments = assignmentService.getAssignmentsByTeacher(teacherId);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<List<AssignmentDto>> getAssignmentsByClass(@PathVariable Long classId) {
        List<AssignmentDto> assignments = assignmentService.getAssignmentsByClass(classId);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/teacher/{teacherId}/upcoming")
    public ResponseEntity<List<AssignmentDto>> getUpcomingAssignments(@PathVariable Long teacherId) {
        List<AssignmentDto> assignments = assignmentService.getUpcomingAssignments(teacherId);
        return ResponseEntity.ok(assignments);
    }

    @PostMapping
    public ResponseEntity<AssignmentDto> createAssignment(@Valid @RequestBody AssignmentDto assignmentDto) {
        AssignmentDto createdAssignment = assignmentService.createAssignment(assignmentDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdAssignment);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AssignmentDto> updateAssignment(@PathVariable Long id, 
                                                         @Valid @RequestBody AssignmentDto assignmentDto) {
        AssignmentDto updatedAssignment = assignmentService.updateAssignment(id, assignmentDto);
        return ResponseEntity.ok(updatedAssignment);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAssignment(@PathVariable Long id) {
        assignmentService.deleteAssignment(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getAssignmentStats() {
        Map<String, Object> stats = assignmentService.getAssignmentStats();
        return ResponseEntity.ok(stats);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}