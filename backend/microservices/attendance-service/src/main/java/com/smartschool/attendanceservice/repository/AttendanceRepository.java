package com.smartschool.attendanceservice.repository;

import com.smartschool.attendanceservice.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<AttendanceRecord, Long> {
    
    List<AttendanceRecord> findByStudentId(Long studentId);
    
    List<AttendanceRecord> findByClassId(Long classId);
    
    List<AttendanceRecord> findByAttendanceDate(LocalDate date);
    
    List<AttendanceRecord> findByClassIdAndAttendanceDate(Long classId, LocalDate date);
    
    Optional<AttendanceRecord> findByStudentIdAndAttendanceDate(Long studentId, LocalDate date);
    
    @Query("SELECT a FROM AttendanceRecord a WHERE a.studentId = :studentId AND a.attendanceDate BETWEEN :startDate AND :endDate")
    List<AttendanceRecord> findByStudentIdAndDateRange(@Param("studentId") Long studentId, 
                                                      @Param("startDate") LocalDate startDate, 
                                                      @Param("endDate") LocalDate endDate);
    
    @Query("SELECT a FROM AttendanceRecord a WHERE a.classId = :classId AND a.attendanceDate BETWEEN :startDate AND :endDate")
    List<AttendanceRecord> findByClassIdAndDateRange(@Param("classId") Long classId, 
                                                    @Param("startDate") LocalDate startDate, 
                                                    @Param("endDate") LocalDate endDate);
    
    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.studentId = :studentId AND a.status = 'PRESENT' AND a.attendanceDate BETWEEN :startDate AND :endDate")
    Long countPresentDays(@Param("studentId") Long studentId, 
                         @Param("startDate") LocalDate startDate, 
                         @Param("endDate") LocalDate endDate);
    
    @Query("SELECT COUNT(a) FROM AttendanceRecord a WHERE a.studentId = :studentId AND a.attendanceDate BETWEEN :startDate AND :endDate")
    Long countTotalDays(@Param("studentId") Long studentId, 
                       @Param("startDate") LocalDate startDate, 
                       @Param("endDate") LocalDate endDate);
    
    @Query("SELECT a FROM AttendanceRecord a WHERE a.classId = :classId AND a.status = 'ABSENT' AND a.attendanceDate = :date")
    List<AttendanceRecord> findAbsentStudentsByClassAndDate(@Param("classId") Long classId, 
                                                           @Param("date") LocalDate date);
}