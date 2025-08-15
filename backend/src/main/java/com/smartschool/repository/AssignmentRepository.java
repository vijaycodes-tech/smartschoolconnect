package com.smartschool.repository;

import com.smartschool.entity.Assignment;
import com.smartschool.entity.SchoolClass;
import com.smartschool.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findBySchoolClass(SchoolClass schoolClass);
    
    List<Assignment> findByTeacher(Teacher teacher);
    
    List<Assignment> findBySubject(String subject);
    
    @Query("SELECT a FROM Assignment a WHERE a.schoolClass.id = :classId AND a.status = :status")
    List<Assignment> findByClassAndStatus(@Param("classId") Long classId, 
                                        @Param("status") Assignment.AssignmentStatus status);
    
    @Query("SELECT a FROM Assignment a WHERE a.teacher.id = :teacherId AND a.status = :status")
    List<Assignment> findByTeacherAndStatus(@Param("teacherId") Long teacherId, 
                                          @Param("status") Assignment.AssignmentStatus status);
    
    @Query("SELECT a FROM Assignment a WHERE a.schoolClass.id = :classId AND a.dueDate BETWEEN :startDate AND :endDate")
    List<Assignment> findByClassAndDueDateBetween(@Param("classId") Long classId,
                                                @Param("startDate") LocalDateTime startDate,
                                                @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT a FROM Assignment a WHERE a.dueDate < :currentDate AND a.status = :status")
    List<Assignment> findOverdueAssignments(@Param("currentDate") LocalDateTime currentDate,
                                          @Param("status") Assignment.AssignmentStatus status);
    
    @Query("SELECT a FROM Assignment a WHERE a.schoolClass.id = :classId AND a.dueDate >= :currentDate AND a.status = :status ORDER BY a.dueDate ASC")
    List<Assignment> findUpcomingAssignmentsByClass(@Param("classId") Long classId,
                                                  @Param("currentDate") LocalDateTime currentDate,
                                                  @Param("status") Assignment.AssignmentStatus status);
    
    @Query("SELECT a FROM Assignment a WHERE a.teacher.id = :teacherId ORDER BY a.createdAt DESC")
    List<Assignment> findByTeacherOrderByCreatedAtDesc(@Param("teacherId") Long teacherId);
    
    @Query("SELECT COUNT(a) FROM Assignment a WHERE a.teacher.id = :teacherId AND a.status = :status")
    Long countByTeacherAndStatus(@Param("teacherId") Long teacherId, 
                               @Param("status") Assignment.AssignmentStatus status);
}