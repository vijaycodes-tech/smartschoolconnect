package com.smartschool.repository;

import com.smartschool.entity.SchoolClass;
import com.smartschool.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SchoolClassRepository extends JpaRepository<SchoolClass, Long> {
    List<SchoolClass> findByGrade(Integer grade);
    
    List<SchoolClass> findByAcademicYear(String academicYear);
    
    List<SchoolClass> findByClassTeacher(Teacher teacher);
    
    Optional<SchoolClass> findByNameAndAcademicYear(String name, String academicYear);
    
    @Query("SELECT sc FROM SchoolClass sc WHERE sc.isActive = true")
    List<SchoolClass> findActiveClasses();
    
    @Query("SELECT sc FROM SchoolClass sc WHERE sc.grade = :grade AND sc.isActive = true")
    List<SchoolClass> findActiveClassesByGrade(@Param("grade") Integer grade);
    
    @Query("SELECT sc FROM SchoolClass sc WHERE sc.academicYear = :academicYear AND sc.isActive = true")
    List<SchoolClass> findActiveClassesByAcademicYear(@Param("academicYear") String academicYear);
    
    @Query("SELECT sc FROM SchoolClass sc WHERE sc.grade = :grade AND sc.academicYear = :academicYear AND sc.isActive = true")
    List<SchoolClass> findActiveClassesByGradeAndYear(@Param("grade") Integer grade, @Param("academicYear") String academicYear);
    
    @Query("SELECT DISTINCT sc.grade FROM SchoolClass sc WHERE sc.isActive = true ORDER BY sc.grade")
    List<Integer> findDistinctActiveGrades();
    
    @Query("SELECT DISTINCT sc.academicYear FROM SchoolClass sc WHERE sc.isActive = true ORDER BY sc.academicYear DESC")
    List<String> findDistinctAcademicYears();
    
    @Query("SELECT COUNT(sc) FROM SchoolClass sc WHERE sc.isActive = true")
    Long countActiveClasses();
}