package com.smartschool.assignmentservice.repository;

import com.smartschool.assignmentservice.entity.AssignmentSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {
    
    List<AssignmentSubmission> findByAssignmentId(Long assignmentId);
    
    List<AssignmentSubmission> findByStudentId(Long studentId);
    
    Optional<AssignmentSubmission> findByAssignmentIdAndStudentId(Long assignmentId, Long studentId);
    
    List<AssignmentSubmission> findByStatus(AssignmentSubmission.Status status);
    
    @Query("SELECT s FROM AssignmentSubmission s WHERE s.assignmentId = :assignmentId AND s.status = :status")
    List<AssignmentSubmission> findByAssignmentIdAndStatus(@Param("assignmentId") Long assignmentId, 
                                                          @Param("status") AssignmentSubmission.Status status);
    
    @Query("SELECT COUNT(s) FROM AssignmentSubmission s WHERE s.assignmentId = :assignmentId")
    Long countByAssignmentId(@Param("assignmentId") Long assignmentId);
    
    @Query("SELECT COUNT(s) FROM AssignmentSubmission s WHERE s.assignmentId = :assignmentId AND s.status = 'GRADED'")
    Long countGradedByAssignmentId(@Param("assignmentId") Long assignmentId);
    
    @Query("SELECT s FROM AssignmentSubmission s WHERE s.studentId = :studentId AND s.status = 'SUBMITTED'")
    List<AssignmentSubmission> findPendingSubmissionsByStudent(@Param("studentId") Long studentId);
}