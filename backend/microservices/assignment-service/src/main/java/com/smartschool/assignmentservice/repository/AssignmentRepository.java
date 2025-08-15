package com.smartschool.assignmentservice.repository;

import com.smartschool.assignmentservice.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    
    List<Assignment> findByTeacherId(Long teacherId);
    
    List<Assignment> findByClassId(Long classId);
    
    List<Assignment> findBySubjectId(Long subjectId);
    
    List<Assignment> findByStatus(Assignment.Status status);
    
    @Query("SELECT a FROM Assignment a WHERE a.dueDate BETWEEN :startDate AND :endDate")
    List<Assignment> findByDueDateBetween(@Param("startDate") LocalDateTime startDate, 
                                         @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT a FROM Assignment a WHERE a.classId = :classId AND a.status = :status")
    List<Assignment> findByClassIdAndStatus(@Param("classId") Long classId, 
                                          @Param("status") Assignment.Status status);
    
    @Query("SELECT a FROM Assignment a WHERE a.teacherId = :teacherId AND a.dueDate > :currentDate ORDER BY a.dueDate ASC")
    List<Assignment> findUpcomingAssignmentsByTeacher(@Param("teacherId") Long teacherId, 
                                                     @Param("currentDate") LocalDateTime currentDate);
    
    @Query("SELECT COUNT(a) FROM Assignment a WHERE a.teacherId = :teacherId")
    Long countByTeacherId(@Param("teacherId") Long teacherId);
}