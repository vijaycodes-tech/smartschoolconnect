package com.smartschool.notificationservice.entity;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Notification {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(length = 2000, nullable = false)
    private String message;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationType type;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority = Priority.MEDIUM;
    
    @Column(name = "sender_id", nullable = false)
    private Long senderId;
    
    @Column(name = "sender_type")
    @Enumerated(EnumType.STRING)
    private SenderType senderType = SenderType.SYSTEM;
    
    // Recipient Information
    @Column(name = "recipient_id")
    private Long recipientId; // Specific user ID, null for broadcast
    
    @Column(name = "recipient_type")
    @Enumerated(EnumType.STRING)
    private RecipientType recipientType = RecipientType.USER;
    
    @Column(name = "recipient_group")
    private String recipientGroup; // "ALL", "CLASS_10A", "TEACHERS", etc.
    
    // Channel Configuration
    @Column(name = "send_email")
    private Boolean sendEmail = false;
    
    @Column(name = "send_sms")
    private Boolean sendSms = false;
    
    @Column(name = "send_push")
    private Boolean sendPush = true;
    
    @Column(name = "send_whatsapp")
    private Boolean sendWhatsapp = false;
    
    // Status and Timing
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.PENDING;
    
    @Column(name = "scheduled_at")
    private LocalDateTime scheduledAt;
    
    @Column(name = "sent_at")
    private LocalDateTime sentAt;
    
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;
    
    // Additional Information
    @Column(name = "action_url")
    private String actionUrl; // Deep link or web URL
    
    @Column(name = "image_url")
    private String imageUrl;
    
    @Column(name = "read_receipt")
    private Boolean readReceipt = false;
    
    @Column(name = "delivery_count")
    private Integer deliveryCount = 0;
    
    @Column(name = "failure_reason")
    private String failureReason;
    
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public enum NotificationType {
        ANNOUNCEMENT, ASSIGNMENT, ATTENDANCE_ALERT, FEE_REMINDER, 
        EXAM_SCHEDULE, RESULT_PUBLISHED, EMERGENCY, GENERAL, 
        BIRTHDAY_WISH, EVENT_REMINDER
    }
    
    public enum Priority {
        LOW, MEDIUM, HIGH, URGENT
    }
    
    public enum SenderType {
        SYSTEM, ADMIN, TEACHER, STUDENT
    }
    
    public enum RecipientType {
        USER, GROUP, ROLE, CLASS, ALL
    }
    
    public enum Status {
        PENDING, SCHEDULED, SENDING, SENT, FAILED, CANCELLED
    }
}