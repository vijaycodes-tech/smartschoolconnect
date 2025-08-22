package com.smartschool.userservice.repository;

import com.smartschool.userservice.entity.UserActivity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface UserActivityRepository extends JpaRepository<UserActivity, Long> {
    
    List<UserActivity> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    
    @Query("SELECT COUNT(ua) FROM UserActivity ua WHERE ua.userId = :userId AND ua.createdAt >= :startDate")
    Long countByUserIdAndCreatedAtAfter(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT ua FROM UserActivity ua WHERE ua.userId = :userId AND ua.type = :type ORDER BY ua.createdAt DESC")
    List<UserActivity> findByUserIdAndType(@Param("userId") Long userId, @Param("type") String type, Pageable pageable);
    
    @Query("SELECT COUNT(ua) FROM UserActivity ua WHERE ua.userId = :userId AND ua.type = 'LOGIN' AND ua.createdAt >= :startDate")
    Long countLoginsByUserIdAfter(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    void deleteByUserIdAndCreatedAtBefore(Long userId, LocalDateTime beforeDate);
}