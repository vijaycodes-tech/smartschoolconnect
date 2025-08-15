package com.smartschool.studentservice.repository;

import com.smartschool.studentservice.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    
    Optional<Student> findByUserId(Long userId);
    
    Optional<Student> findByStudentId(String studentId);
    
    Optional<Student> findByEmail(String email);
    
    Boolean existsByStudentId(String studentId);
    
    Boolean existsByEmail(String email);
    
    Boolean existsByUserId(Long userId);
    
    List<Student> findByStatus(Student.Status status);
    
    @Query("SELECT s FROM Student s WHERE s.status = 'ACTIVE'")
    List<Student> findActiveStudents();
    
    @Query("SELECT s FROM Student s WHERE s.className = :className AND s.status = 'ACTIVE'")
    List<Student> findActiveStudentsByClass(@Param("className") String className);
    
    @Query("SELECT s FROM Student s WHERE s.className = :className AND s.section = :section AND s.status = 'ACTIVE'")
    List<Student> findActiveStudentsByClassAndSection(@Param("className") String className, 
                                                     @Param("section") String section);
    
    @Query("SELECT s FROM Student s WHERE (s.firstName LIKE %:search% OR s.lastName LIKE %:search% OR s.studentId LIKE %:search% OR s.email LIKE %:search%) AND s.status = 'ACTIVE'")
    List<Student> searchActiveStudents(@Param("search") String search);
    
    @Query("SELECT COUNT(s) FROM Student s WHERE s.status = :status")
    Long countByStatus(@Param("status") Student.Status status);
    
    @Query("SELECT COUNT(s) FROM Student s WHERE s.status = 'ACTIVE'")
    Long countActiveStudents();
    
    @Query("SELECT COUNT(s) FROM Student s WHERE s.className = :className AND s.status = 'ACTIVE'")
    Long countActiveStudentsByClass(@Param("className") String className);
    
    @Query("SELECT s.className, COUNT(s) FROM Student s WHERE s.status = 'ACTIVE' GROUP BY s.className")
    List<Object[]> getStudentCountByClass();
}