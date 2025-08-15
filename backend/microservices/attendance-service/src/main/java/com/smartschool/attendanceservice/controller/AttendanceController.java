package com.smartschool.attendanceservice.controller;

import com.smartschool.attendanceservice.dto.AttendanceDto;
import com.smartschool.attendanceservice.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<AttendanceDto>> getAttendanceByStudent(@PathVariable Long studentId) {
        List<AttendanceDto> attendance = attendanceService.getAttendanceByStudent(studentId);
        return ResponseEntity.ok(attendance);
    }

    @GetMapping("/class/{classId}")
    public ResponseEntity<List<AttendanceDto>> getAttendanceByClass(@PathVariable Long classId) {
        List<AttendanceDto> attendance = attendanceService.getAttendanceByClass(classId);
        return ResponseEntity.ok(attendance);
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<List<AttendanceDto>> getAttendanceByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<AttendanceDto> attendance = attendanceService.getAttendanceByDate(date);
        return ResponseEntity.ok(attendance);
    }

    @GetMapping("/class/{classId}/date/{date}")
    public ResponseEntity<List<AttendanceDto>> getAttendanceByClassAndDate(
            @PathVariable Long classId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<AttendanceDto> attendance = attendanceService.getAttendanceByClassAndDate(classId, date);
        return ResponseEntity.ok(attendance);
    }

    @PostMapping
    public ResponseEntity<AttendanceDto> markAttendance(@Valid @RequestBody AttendanceDto attendanceDto) {
        AttendanceDto markedAttendance = attendanceService.markAttendance(attendanceDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(markedAttendance);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AttendanceDto> updateAttendance(@PathVariable Long id, 
                                                         @Valid @RequestBody AttendanceDto attendanceDto) {
        AttendanceDto updatedAttendance = attendanceService.updateAttendance(id, attendanceDto);
        return ResponseEntity.ok(updatedAttendance);
    }

    @GetMapping("/student/{studentId}/stats")
    public ResponseEntity<Map<String, Object>> getStudentAttendanceStats(
            @PathVariable Long studentId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> stats = attendanceService.getStudentAttendanceStats(studentId, startDate, endDate);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/class/{classId}/stats")
    public ResponseEntity<Map<String, Object>> getClassAttendanceStats(
            @PathVariable Long classId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        Map<String, Object> stats = attendanceService.getClassAttendanceStats(classId, date);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/class/{classId}/absent")
    public ResponseEntity<List<AttendanceDto>> getAbsentStudents(
            @PathVariable Long classId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<AttendanceDto> absentStudents = attendanceService.getAbsentStudents(classId, date);
        return ResponseEntity.ok(absentStudents);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}