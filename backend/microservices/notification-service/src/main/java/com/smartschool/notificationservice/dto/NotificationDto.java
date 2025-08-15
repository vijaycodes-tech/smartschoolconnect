package com.smartschool.notificationservice.dto;

import com.smartschool.notificationservice.entity.Notification;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDto {
    
    private Long id;
    
    @NotBlank(message = "Title is required")
    private String title;
    
    @NotBlank(message = "Message is required")
    private String message;
    
    @NotNull(message = "Type is required")
    private Notification.NotificationType type;
    
    private Notification.Priority priority;
    
    @NotNull(message = "Sender ID is required")
    private Long senderId;
    
    private Notification.SenderType senderType;
    private Long recipientId;
    private Notification.RecipientType recipientType;
    private String recipientGroup;
    
    // Channel preferences
    private Boolean sendEmail;
    private Boolean sendSms;
    private Boolean sendPush;
    private Boolean sendWhatsapp;
    
    // Status and timing
    private Notification.Status status;
    private LocalDateTime scheduledAt;
    private LocalDateTime sentAt;
    private LocalDateTime expiresAt;
    
    // Additional properties
    private String actionUrl;
    private String imageUrl;
    private Boolean readReceipt;
    private Integer deliveryCount;
    private String failureReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Response fields
    private String senderName;
    private String recipientName;
}