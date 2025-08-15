package com.smartschool.adminservice.repository;

import com.smartschool.adminservice.entity.SystemLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SystemLogRepository extends JpaRepository<SystemLog, Long> {
    
    List<SystemLog> findByAdminId(Long adminId);
    
    List<SystemLog> findByAction(String action);
    
    List<SystemLog> findByEntityType(String entityType);
    
    List<SystemLog> findByLogLevel(SystemLog.LogLevel logLevel);
    
    @Query("SELECT s FROM SystemLog s WHERE s.createdAt BETWEEN :startDate AND :endDate ORDER BY s.createdAt DESC")
    List<SystemLog> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                   @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT s FROM SystemLog s WHERE s.adminId = :adminId AND s.createdAt BETWEEN :startDate AND :endDate ORDER BY s.createdAt DESC")
    List<SystemLog> findByAdminIdAndDateRange(@Param("adminId") Long adminId,
                                             @Param("startDate") LocalDateTime startDate, 
                                             @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT s FROM SystemLog s ORDER BY s.createdAt DESC")
    List<SystemLog> findAllOrderByCreatedAtDesc();
    
    @Query("SELECT COUNT(s) FROM SystemLog s WHERE s.logLevel = 'ERROR' AND s.createdAt >= :since")
    Long countErrorLogsSince(@Param("since") LocalDateTime since);
    
    @Query("SELECT COUNT(s) FROM SystemLog s WHERE s.adminId = :adminId")
    Long countByAdminId(@Param("adminId") Long adminId);
}