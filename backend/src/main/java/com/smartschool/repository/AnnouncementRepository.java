package com.smartschool.repository;

import com.smartschool.entity.Announcement;
import com.smartschool.entity.SchoolClass;
import com.smartschool.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findByAuthor(User author);
    
    List<Announcement> findByType(Announcement.AnnouncementType type);
    
    List<Announcement> findByTargetClass(SchoolClass targetClass);
    
    @Query("SELECT a FROM Announcement a WHERE a.isActive = true AND (a.publishAt IS NULL OR a.publishAt <= :currentTime) AND (a.expiresAt IS NULL OR a.expiresAt > :currentTime)")
    List<Announcement> findActiveAnnouncements(@Param("currentTime") LocalDateTime currentTime);
    
    @Query("SELECT a FROM Announcement a WHERE a.isActive = true AND (a.targetClass IS NULL OR a.targetClass.id = :classId) AND (a.publishAt IS NULL OR a.publishAt <= :currentTime) AND (a.expiresAt IS NULL OR a.expiresAt > :currentTime) ORDER BY a.priority DESC, a.createdAt DESC")
    List<Announcement> findActiveAnnouncementsForClass(@Param("classId") Long classId, 
                                                     @Param("currentTime") LocalDateTime currentTime);
    
    @Query("SELECT a FROM Announcement a WHERE a.isActive = true AND a.targetClass IS NULL AND (a.publishAt IS NULL OR a.publishAt <= :currentTime) AND (a.expiresAt IS NULL OR a.expiresAt > :currentTime) ORDER BY a.priority DESC, a.createdAt DESC")
    List<Announcement> findGeneralActiveAnnouncements(@Param("currentTime") LocalDateTime currentTime);
    
    @Query("SELECT a FROM Announcement a WHERE a.priority = :priority AND a.isActive = true")
    List<Announcement> findByPriority(@Param("priority") Announcement.Priority priority);
    
    @Query("SELECT a FROM Announcement a WHERE a.type = :type AND a.isActive = true AND (a.publishAt IS NULL OR a.publishAt <= :currentTime) AND (a.expiresAt IS NULL OR a.expiresAt > :currentTime)")
    List<Announcement> findActiveAnnouncementsByType(@Param("type") Announcement.AnnouncementType type,
                                                   @Param("currentTime") LocalDateTime currentTime);
    
    @Query("SELECT COUNT(a) FROM Announcement a WHERE a.author.id = :authorId AND a.isActive = true")
    Long countActiveAnnouncementsByAuthor(@Param("authorId") Long authorId);
    
    @Query("SELECT a FROM Announcement a WHERE a.createdAt BETWEEN :startDate AND :endDate ORDER BY a.createdAt DESC")
    List<Announcement> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate,
                                            @Param("endDate") LocalDateTime endDate);
}