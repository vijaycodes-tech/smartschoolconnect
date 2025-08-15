package com.smartschool.repository;

import com.smartschool.entity.Attendance;
import com.smartschool.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByStudent(Student student);
    
    List<Attendance> findByDate(LocalDate date);
    
    Optional<Attendance> findByStudentAndDate(Student student, LocalDate date);
    
    @Query("SELECT a FROM Attendance a WHERE a.student = :student AND a.date BETWEEN :startDate AND :endDate")
    List<Attendance> findByStudentAndDateBetween(@Param("student") Student student, 
                                               @Param("startDate") LocalDate startDate, 
                                               @Param("endDate") LocalDate endDate);
    
    @Query("SELECT a FROM Attendance a WHERE a.student.schoolClass.id = :classId AND a.date = :date")
    List<Attendance> findByClassAndDate(@Param("classId") Long classId, @Param("date") LocalDate date);
    
    @Query("SELECT a FROM Attendance a WHERE a.student.schoolClass.id = :classId AND a.date BETWEEN :startDate AND :endDate")
    List<Attendance> findByClassAndDateBetween(@Param("classId") Long classId, 
                                             @Param("startDate") LocalDate startDate, 
                                             @Param("endDate") LocalDate endDate);
    
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.student = :student AND a.status = :status AND a.date BETWEEN :startDate AND :endDate")
    Long countByStudentAndStatusAndDateBetween(@Param("student") Student student, 
                                             @Param("status") Attendance.AttendanceStatus status,
                                             @Param("startDate") LocalDate startDate, 
                                             @Param("endDate") LocalDate endDate);
    
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.student = :student AND a.date BETWEEN :startDate AND :endDate")
    Long countByStudentAndDateBetween(@Param("student") Student student, 
                                    @Param("startDate") LocalDate startDate, 
                                    @Param("endDate") LocalDate endDate);
    
    @Query("SELECT a.status, COUNT(a) FROM Attendance a WHERE a.student.schoolClass.id = :classId AND a.date BETWEEN :startDate AND :endDate GROUP BY a.status")
    List<Object[]> getAttendanceStatsByClassAndDateRange(@Param("classId") Long classId,
                                                       @Param("startDate") LocalDate startDate,
                                                       @Param("endDate") LocalDate endDate);
}