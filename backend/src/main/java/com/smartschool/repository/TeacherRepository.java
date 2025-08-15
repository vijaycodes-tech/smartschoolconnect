package com.smartschool.repository;

import com.smartschool.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeacherRepository extends JpaRepository<Teacher, Long> {
    Optional<Teacher> findByEmployeeId(String employeeId);
    
    Optional<Teacher> findByUserId(Long userId);
    
    @Query("SELECT t FROM Teacher t WHERE t.user.isActive = true")
    List<Teacher> findActiveTeachers();
    
    @Query("SELECT t FROM Teacher t WHERE :subject MEMBER OF t.subjects AND t.user.isActive = true")
    List<Teacher> findBySubjectsContaining(@Param("subject") String subject);
    
    @Query("SELECT t FROM Teacher t WHERE t.department = :department AND t.user.isActive = true")
    List<Teacher> findByDepartment(@Param("department") String department);
    
    @Query("SELECT t FROM Teacher t WHERE t.isClassTeacher = true AND t.user.isActive = true")
    List<Teacher> findClassTeachers();
    
    @Query("SELECT t FROM Teacher t WHERE (t.user.firstName LIKE %:search% OR t.user.lastName LIKE %:search% OR t.employeeId LIKE %:search%) AND t.user.isActive = true")
    List<Teacher> searchActiveTeachers(@Param("search") String search);
    
    Boolean existsByEmployeeId(String employeeId);
    
    @Query("SELECT COUNT(t) FROM Teacher t WHERE t.user.isActive = true")
    Long countActiveTeachers();
}