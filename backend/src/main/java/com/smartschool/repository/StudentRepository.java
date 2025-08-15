package com.smartschool.repository;

import com.smartschool.entity.Student;
import com.smartschool.entity.SchoolClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByStudentId(String studentId);
    
    Optional<Student> findByUserId(Long userId);
    
    List<Student> findBySchoolClass(SchoolClass schoolClass);
    
    @Query("SELECT s FROM Student s WHERE s.schoolClass.id = :classId")
    List<Student> findBySchoolClassId(@Param("classId") Long classId);
    
    @Query("SELECT s FROM Student s WHERE s.user.isActive = true")
    List<Student> findActiveStudents();
    
    @Query("SELECT s FROM Student s WHERE s.schoolClass = :schoolClass AND s.user.isActive = true")
    List<Student> findActiveStudentsByClass(@Param("schoolClass") SchoolClass schoolClass);
    
    @Query("SELECT COUNT(s) FROM Student s WHERE s.schoolClass = :schoolClass AND s.user.isActive = true")
    Long countActiveStudentsByClass(@Param("schoolClass") SchoolClass schoolClass);
    
    @Query("SELECT s FROM Student s WHERE (s.user.firstName LIKE %:search% OR s.user.lastName LIKE %:search% OR s.studentId LIKE %:search%) AND s.user.isActive = true")
    List<Student> searchActiveStudents(@Param("search") String search);
    
    Boolean existsByStudentId(String studentId);
}