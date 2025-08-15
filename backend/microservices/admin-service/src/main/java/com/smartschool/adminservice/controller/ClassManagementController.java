package com.smartschool.adminservice.controller;

import com.smartschool.adminservice.dto.ClassDto;
import com.smartschool.adminservice.service.ClassManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/classes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ClassManagementController {

    private final ClassManagementService classManagementService;

    @GetMapping
    public ResponseEntity<List<ClassDto>> getAllClasses() {
        List<ClassDto> classes = classManagementService.getAllClasses();
        return ResponseEntity.ok(classes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClassDto> getClassById(@PathVariable Long id) {
        ClassDto classDto = classManagementService.getClassById(id);
        return ResponseEntity.ok(classDto);
    }

    @PostMapping
    public ResponseEntity<ClassDto> createClass(@Valid @RequestBody ClassDto classDto) {
        ClassDto createdClass = classManagementService.createClass(classDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdClass);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClassDto> updateClass(@PathVariable Long id, 
                                               @Valid @RequestBody ClassDto classDto) {
        ClassDto updatedClass = classManagementService.updateClass(id, classDto);
        return ResponseEntity.ok(updatedClass);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClass(@PathVariable Long id) {
        classManagementService.deleteClass(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getClassStats() {
        Map<String, Object> stats = classManagementService.getClassStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<Map<String, Object>> getClassStudents(@PathVariable Long id) {
        Map<String, Object> students = classManagementService.getClassStudents(id);
        return ResponseEntity.ok(students);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}