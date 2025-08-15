package com.smartschool.teacherservice.repository;

import com.smartschool.teacherservice.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeacherRepository extends JpaRepository<Teacher, Long> {
    
    Optional<Teacher> findByUserId(Long userId);
    
    Optional<Teacher> findByEmployeeId(String employeeId);
    
    Optional<Teacher> findByEmail(String email);
    
    Boolean existsByEmployeeId(String employeeId);
    
    Boolean existsByEmail(String email);
    
    Boolean existsByUserId(Long userId);
    
    List<Teacher> findByStatus(Teacher.Status status);
    
    @Query("SELECT t FROM Teacher t WHERE t.status = 'ACTIVE'")
    List<Teacher> findActiveTeachers();
    
    @Query("SELECT t FROM Teacher t WHERE :subject MEMBER OF t.subjects AND t.status = 'ACTIVE'")
    List<Teacher> findActiveTeachersBySubject(@Param("subject") String subject);
    
    @Query("SELECT t FROM Teacher t WHERE :className MEMBER OF t.classesAssigned AND t.status = 'ACTIVE'")
    List<Teacher> findActiveTeachersByClass(@Param("className") String className);
    
    @Query("SELECT t FROM Teacher t WHERE (t.firstName LIKE %:search% OR t.lastName LIKE %:search% OR t.employeeId LIKE %:search% OR t.email LIKE %:search%) AND t.status = 'ACTIVE'")
    List<Teacher> searchActiveTeachers(@Param("search") String search);
    
    @Query("SELECT COUNT(t) FROM Teacher t WHERE t.status = :status")
    Long countByStatus(@Param("status") Teacher.Status status);
    
    @Query("SELECT COUNT(t) FROM Teacher t WHERE t.status = 'ACTIVE'")
    Long countActiveTeachers();
}