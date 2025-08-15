package com.smartschool.adminservice.service;

import com.smartschool.adminservice.dto.ClassDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@Service
@RequiredArgsConstructor
public class ClassManagementService {

    private static final AtomicLong idCounter = new AtomicLong(1);

    public List<ClassDto> getAllClasses() {
        // Sample data for classes
        return List.of(
            ClassDto.builder()
                .id(1L)
                .className("Mathematics")
                .section("A")
                .grade("10")
                .capacity(40)
                .currentStrength(38)
                .classTeacherId(1L)
                .classTeacherName("Mrs. Smith")
                .room("Room 101")
                .academicYear("2024-25")
                .subjects(List.of("Algebra", "Geometry", "Calculus"))
                .status("ACTIVE")
                .createdAt(LocalDateTime.now().minusMonths(3))
                .updatedAt(LocalDateTime.now())
                .build(),
            ClassDto.builder()
                .id(2L)
                .className("Science")
                .section("B")
                .grade("10")
                .capacity(35)
                .currentStrength(32)
                .classTeacherId(2L)
                .classTeacherName("Mr. Johnson")
                .room("Lab 201")
                .academicYear("2024-25")
                .subjects(List.of("Physics", "Chemistry", "Biology"))
                .status("ACTIVE")
                .createdAt(LocalDateTime.now().minusMonths(3))
                .updatedAt(LocalDateTime.now())
                .build(),
            ClassDto.builder()
                .id(3L)
                .className("English")
                .section("A")
                .grade("9")
                .capacity(45)
                .currentStrength(42)
                .classTeacherId(3L)
                .classTeacherName("Ms. Davis")
                .room("Room 105")
                .academicYear("2024-25")
                .subjects(List.of("Literature", "Grammar", "Writing"))
                .status("ACTIVE")
                .createdAt(LocalDateTime.now().minusMonths(3))
                .updatedAt(LocalDateTime.now())
                .build()
        );
    }

    public ClassDto getClassById(Long id) {
        return getAllClasses().stream()
                .filter(classDto -> classDto.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Class not found with id: " + id));
    }

    public ClassDto createClass(ClassDto classDto) {
        // Simulate creating a new class
        classDto.setId(idCounter.getAndIncrement());
        classDto.setCurrentStrength(0);
        classDto.setStatus("ACTIVE");
        classDto.setCreatedAt(LocalDateTime.now());
        classDto.setUpdatedAt(LocalDateTime.now());
        return classDto;
    }

    public ClassDto updateClass(Long id, ClassDto classDto) {
        // Simulate updating a class
        ClassDto existingClass = getClassById(id);
        classDto.setId(id);
        classDto.setCreatedAt(existingClass.getCreatedAt());
        classDto.setUpdatedAt(LocalDateTime.now());
        return classDto;
    }

    public void deleteClass(Long id) {
        // Simulate deleting a class
        ClassDto existingClass = getClassById(id);
        // In real implementation, you would mark as inactive or delete from database
    }

    public Map<String, Object> getClassStats() {
        List<ClassDto> classes = getAllClasses();
        return Map.of(
            "totalClasses", classes.size(),
            "activeClasses", classes.stream().filter(c -> "ACTIVE".equals(c.getStatus())).count(),
            "totalStudents", classes.stream().mapToInt(ClassDto::getCurrentStrength).sum(),
            "avgClassSize", classes.stream().mapToInt(ClassDto::getCurrentStrength).average().orElse(0),
            "classByGrade", Map.of(
                "Grade 9", classes.stream().filter(c -> "9".equals(c.getGrade())).count(),
                "Grade 10", classes.stream().filter(c -> "10".equals(c.getGrade())).count(),
                "Grade 11", classes.stream().filter(c -> "11".equals(c.getGrade())).count(),
                "Grade 12", classes.stream().filter(c -> "12".equals(c.getGrade())).count()
            )
        );
    }

    public Map<String, Object> getClassStudents(Long classId) {
        ClassDto classDto = getClassById(classId);
        
        // Sample student data for the class
        List<Map<String, Object>> students = List.of(
            Map.of("id", 1, "name", "John Doe", "rollNumber", "001", "attendance", 95.5),
            Map.of("id", 2, "name", "Jane Smith", "rollNumber", "002", "attendance", 88.2),
            Map.of("id", 3, "name", "Mike Johnson", "rollNumber", "003", "attendance", 92.1)
        );
        
        return Map.of(
            "classInfo", classDto,
            "students", students,
            "totalStudents", students.size(),
            "avgAttendance", students.stream()
                .mapToDouble(s -> (Double) s.get("attendance"))
                .average().orElse(0.0)
        );
    }
}