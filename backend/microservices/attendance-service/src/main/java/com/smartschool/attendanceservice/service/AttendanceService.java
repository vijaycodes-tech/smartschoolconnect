package com.smartschool.attendanceservice.service;

import com.smartschool.attendanceservice.dto.AttendanceDto;
import com.smartschool.attendanceservice.entity.AttendanceRecord;
import com.smartschool.attendanceservice.repository.AttendanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AttendanceService {
    
    private final AttendanceRepository attendanceRepository;
    
    public List<AttendanceDto> getAttendanceByStudent(Long studentId) {
        return attendanceRepository.findByStudentId(studentId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<AttendanceDto> getAttendanceByClass(Long classId) {
        return attendanceRepository.findByClassId(classId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<AttendanceDto> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<AttendanceDto> getAttendanceByClassAndDate(Long classId, LocalDate date) {
        return attendanceRepository.findByClassIdAndAttendanceDate(classId, date)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public AttendanceDto markAttendance(AttendanceDto attendanceDto) {
        // Check if attendance already exists for student and date
        attendanceRepository.findByStudentIdAndAttendanceDate(
            attendanceDto.getStudentId(), 
            attendanceDto.getAttendanceDate()
        ).ifPresent(existing -> {
            throw new RuntimeException("Attendance already marked for student on this date");
        });
        
        AttendanceRecord record = AttendanceRecord.builder()
                .studentId(attendanceDto.getStudentId())
                .classId(attendanceDto.getClassId())
                .subjectId(attendanceDto.getSubjectId())
                .teacherId(attendanceDto.getTeacherId())
                .attendanceDate(attendanceDto.getAttendanceDate())
                .status(attendanceDto.getStatus())
                .checkInTime(attendanceDto.getCheckInTime())
                .checkOutTime(attendanceDto.getCheckOutTime())
                .markedBy(attendanceDto.getMarkedBy())
                .remarks(attendanceDto.getRemarks())
                .lateArrival(attendanceDto.getLateArrival())
                .earlyDeparture(attendanceDto.getEarlyDeparture())
                .sessionType(attendanceDto.getSessionType())
                .build();
        
        AttendanceRecord savedRecord = attendanceRepository.save(record);
        return convertToDto(savedRecord);
    }
    
    public AttendanceDto updateAttendance(Long id, AttendanceDto attendanceDto) {
        AttendanceRecord existingRecord = attendanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attendance record not found with id: " + id));
        
        existingRecord.setStatus(attendanceDto.getStatus());
        existingRecord.setCheckInTime(attendanceDto.getCheckInTime());
        existingRecord.setCheckOutTime(attendanceDto.getCheckOutTime());
        existingRecord.setRemarks(attendanceDto.getRemarks());
        existingRecord.setLateArrival(attendanceDto.getLateArrival());
        existingRecord.setEarlyDeparture(attendanceDto.getEarlyDeparture());
        
        AttendanceRecord updatedRecord = attendanceRepository.save(existingRecord);
        return convertToDto(updatedRecord);
    }
    
    public Map<String, Object> getStudentAttendanceStats(Long studentId, LocalDate startDate, LocalDate endDate) {
        Long presentDays = attendanceRepository.countPresentDays(studentId, startDate, endDate);
        Long totalDays = attendanceRepository.countTotalDays(studentId, startDate, endDate);
        
        double attendancePercentage = totalDays > 0 ? (presentDays * 100.0) / totalDays : 0.0;
        
        return Map.of(
            "studentId", studentId,
            "presentDays", presentDays,
            "totalDays", totalDays,
            "absentDays", totalDays - presentDays,
            "attendancePercentage", Math.round(attendancePercentage * 100.0) / 100.0,
            "startDate", startDate,
            "endDate", endDate
        );
    }
    
    public Map<String, Object> getClassAttendanceStats(Long classId, LocalDate date) {
        List<AttendanceRecord> classAttendance = attendanceRepository.findByClassIdAndAttendanceDate(classId, date);
        
        long presentCount = classAttendance.stream()
                .filter(record -> record.getStatus() == AttendanceRecord.Status.PRESENT)
                .count();
        
        long absentCount = classAttendance.stream()
                .filter(record -> record.getStatus() == AttendanceRecord.Status.ABSENT)
                .count();
        
        long lateCount = classAttendance.stream()
                .filter(record -> record.getStatus() == AttendanceRecord.Status.LATE)
                .count();
        
        double attendanceRate = classAttendance.size() > 0 ? 
            (presentCount * 100.0) / classAttendance.size() : 0.0;
        
        return Map.of(
            "classId", classId,
            "date", date,
            "totalStudents", classAttendance.size(),
            "presentCount", presentCount,
            "absentCount", absentCount,
            "lateCount", lateCount,
            "attendanceRate", Math.round(attendanceRate * 100.0) / 100.0
        );
    }
    
    public List<AttendanceDto> getAbsentStudents(Long classId, LocalDate date) {
        return attendanceRepository.findAbsentStudentsByClassAndDate(classId, date)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    private AttendanceDto convertToDto(AttendanceRecord record) {
        return AttendanceDto.builder()
                .id(record.getId())
                .studentId(record.getStudentId())
                .classId(record.getClassId())
                .subjectId(record.getSubjectId())
                .teacherId(record.getTeacherId())
                .attendanceDate(record.getAttendanceDate())
                .status(record.getStatus())
                .checkInTime(record.getCheckInTime())
                .checkOutTime(record.getCheckOutTime())
                .markedBy(record.getMarkedBy())
                .remarks(record.getRemarks())
                .lateArrival(record.getLateArrival())
                .earlyDeparture(record.getEarlyDeparture())
                .sessionType(record.getSessionType())
                .createdAt(record.getCreatedAt())
                .updatedAt(record.getUpdatedAt())
                .build();
    }
}