package com.smartschool.notificationservice.repository;

import com.smartschool.notificationservice.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    List<Notification> findBySenderId(Long senderId);
    
    List<Notification> findByRecipientId(Long recipientId);
    
    List<Notification> findByRecipientGroup(String recipientGroup);
    
    List<Notification> findByType(Notification.NotificationType type);
    
    List<Notification> findByStatus(Notification.Status status);
    
    List<Notification> findByPriority(Notification.Priority priority);
    
    @Query("SELECT n FROM Notification n WHERE n.recipientId = :recipientId OR n.recipientType = 'ALL' ORDER BY n.createdAt DESC")
    List<Notification> findNotificationsForUser(@Param("recipientId") Long recipientId);
    
    @Query("SELECT n FROM Notification n WHERE n.scheduledAt <= :currentTime AND n.status = 'SCHEDULED'")
    List<Notification> findScheduledNotificationsDue(@Param("currentTime") LocalDateTime currentTime);
    
    @Query("SELECT n FROM Notification n WHERE n.createdAt BETWEEN :startDate AND :endDate")
    List<Notification> findNotificationsByDateRange(@Param("startDate") LocalDateTime startDate, 
                                                   @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.senderId = :senderId")
    Long countBySenderId(@Param("senderId") Long senderId);
    
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.status = :status")
    Long countByStatus(@Param("status") Notification.Status status);
    
    @Query("SELECT n FROM Notification n WHERE n.recipientGroup IN :groups OR n.recipientType = 'ALL' ORDER BY n.createdAt DESC")
    List<Notification> findNotificationsForGroups(@Param("groups") List<String> groups);
}