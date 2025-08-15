package com.smartschool.notificationservice.service;

import com.smartschool.notificationservice.dto.NotificationDto;
import com.smartschool.notificationservice.entity.Notification;
import com.smartschool.notificationservice.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {
    
    private final NotificationRepository notificationRepository;
    
    public List<NotificationDto> getAllNotifications() {
        return notificationRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public NotificationDto getNotificationById(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));
        return convertToDto(notification);
    }
    
    public List<NotificationDto> getNotificationsForUser(Long userId) {
        return notificationRepository.findNotificationsForUser(userId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<NotificationDto> getNotificationsBySender(Long senderId) {
        return notificationRepository.findBySenderId(senderId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<NotificationDto> getNotificationsByType(Notification.NotificationType type) {
        return notificationRepository.findByType(type)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public NotificationDto createNotification(NotificationDto notificationDto) {
        Notification notification = Notification.builder()
                .title(notificationDto.getTitle())
                .message(notificationDto.getMessage())
                .type(notificationDto.getType())
                .priority(notificationDto.getPriority() != null ? 
                         notificationDto.getPriority() : Notification.Priority.MEDIUM)
                .senderId(notificationDto.getSenderId())
                .senderType(notificationDto.getSenderType())
                .recipientId(notificationDto.getRecipientId())
                .recipientType(notificationDto.getRecipientType())
                .recipientGroup(notificationDto.getRecipientGroup())
                .sendEmail(notificationDto.getSendEmail())
                .sendSms(notificationDto.getSendSms())
                .sendPush(notificationDto.getSendPush())
                .sendWhatsapp(notificationDto.getSendWhatsapp())
                .scheduledAt(notificationDto.getScheduledAt())
                .expiresAt(notificationDto.getExpiresAt())
                .actionUrl(notificationDto.getActionUrl())
                .imageUrl(notificationDto.getImageUrl())
                .readReceipt(notificationDto.getReadReceipt())
                .status(notificationDto.getScheduledAt() != null ? 
                       Notification.Status.SCHEDULED : Notification.Status.PENDING)
                .build();
        
        Notification savedNotification = notificationRepository.save(notification);
        
        // If it's an immediate notification, trigger sending
        if (savedNotification.getScheduledAt() == null || 
            savedNotification.getScheduledAt().isBefore(LocalDateTime.now())) {
            processNotificationSending(savedNotification);
        }
        
        return convertToDto(savedNotification);
    }
    
    public NotificationDto updateNotification(Long id, NotificationDto notificationDto) {
        Notification existingNotification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));
        
        existingNotification.setTitle(notificationDto.getTitle());
        existingNotification.setMessage(notificationDto.getMessage());
        existingNotification.setType(notificationDto.getType());
        existingNotification.setPriority(notificationDto.getPriority());
        existingNotification.setScheduledAt(notificationDto.getScheduledAt());
        existingNotification.setExpiresAt(notificationDto.getExpiresAt());
        existingNotification.setActionUrl(notificationDto.getActionUrl());
        existingNotification.setImageUrl(notificationDto.getImageUrl());
        
        Notification updatedNotification = notificationRepository.save(existingNotification);
        return convertToDto(updatedNotification);
    }
    
    public void deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            throw new RuntimeException("Notification not found with id: " + id);
        }
        notificationRepository.deleteById(id);
    }
    
    public Map<String, Object> getNotificationStats() {
        long totalNotifications = notificationRepository.count();
        long pendingNotifications = notificationRepository.countByStatus(Notification.Status.PENDING);
        long sentNotifications = notificationRepository.countByStatus(Notification.Status.SENT);
        long failedNotifications = notificationRepository.countByStatus(Notification.Status.FAILED);
        
        return Map.of(
            "totalNotifications", totalNotifications,
            "pendingNotifications", pendingNotifications,
            "sentNotifications", sentNotifications,
            "failedNotifications", failedNotifications,
            "scheduledNotifications", notificationRepository.countByStatus(Notification.Status.SCHEDULED)
        );
    }
    
    public List<NotificationDto> getScheduledNotificationsDue() {
        return notificationRepository.findScheduledNotificationsDue(LocalDateTime.now())
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public NotificationDto sendBroadcastNotification(NotificationDto notificationDto) {
        notificationDto.setRecipientType(Notification.RecipientType.ALL);
        notificationDto.setRecipientGroup("ALL");
        return createNotification(notificationDto);
    }
    
    public NotificationDto sendClassNotification(Long classId, NotificationDto notificationDto) {
        notificationDto.setRecipientType(Notification.RecipientType.CLASS);
        notificationDto.setRecipientGroup("CLASS_" + classId);
        return createNotification(notificationDto);
    }
    
    private void processNotificationSending(Notification notification) {
        // Here would be the logic to send notifications via different channels
        // For now, we'll just mark it as sent
        notification.setStatus(Notification.Status.SENT);
        notification.setSentAt(LocalDateTime.now());
        notification.setDeliveryCount(1);
        notificationRepository.save(notification);
    }
    
    private NotificationDto convertToDto(Notification notification) {
        return NotificationDto.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .priority(notification.getPriority())
                .senderId(notification.getSenderId())
                .senderType(notification.getSenderType())
                .recipientId(notification.getRecipientId())
                .recipientType(notification.getRecipientType())
                .recipientGroup(notification.getRecipientGroup())
                .sendEmail(notification.getSendEmail())
                .sendSms(notification.getSendSms())
                .sendPush(notification.getSendPush())
                .sendWhatsapp(notification.getSendWhatsapp())
                .status(notification.getStatus())
                .scheduledAt(notification.getScheduledAt())
                .sentAt(notification.getSentAt())
                .expiresAt(notification.getExpiresAt())
                .actionUrl(notification.getActionUrl())
                .imageUrl(notification.getImageUrl())
                .readReceipt(notification.getReadReceipt())
                .deliveryCount(notification.getDeliveryCount())
                .failureReason(notification.getFailureReason())
                .createdAt(notification.getCreatedAt())
                .updatedAt(notification.getUpdatedAt())
                .build();
    }
}