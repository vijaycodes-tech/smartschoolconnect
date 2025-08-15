package com.smartschool.notificationservice.controller;

import com.smartschool.notificationservice.dto.NotificationDto;
import com.smartschool.notificationservice.entity.Notification;
import com.smartschool.notificationservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationDto>> getAllNotifications() {
        List<NotificationDto> notifications = notificationService.getAllNotifications();
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/{id}")
    public ResponseEntity<NotificationDto> getNotificationById(@PathVariable Long id) {
        NotificationDto notification = notificationService.getNotificationById(id);
        return ResponseEntity.ok(notification);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<NotificationDto>> getNotificationsForUser(@PathVariable Long userId) {
        List<NotificationDto> notifications = notificationService.getNotificationsForUser(userId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/sender/{senderId}")
    public ResponseEntity<List<NotificationDto>> getNotificationsBySender(@PathVariable Long senderId) {
        List<NotificationDto> notifications = notificationService.getNotificationsBySender(senderId);
        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<NotificationDto>> getNotificationsByType(@PathVariable Notification.NotificationType type) {
        List<NotificationDto> notifications = notificationService.getNotificationsByType(type);
        return ResponseEntity.ok(notifications);
    }

    @PostMapping
    public ResponseEntity<NotificationDto> createNotification(@Valid @RequestBody NotificationDto notificationDto) {
        NotificationDto createdNotification = notificationService.createNotification(notificationDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdNotification);
    }

    @PostMapping("/broadcast")
    public ResponseEntity<NotificationDto> sendBroadcastNotification(@Valid @RequestBody NotificationDto notificationDto) {
        NotificationDto broadcastNotification = notificationService.sendBroadcastNotification(notificationDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(broadcastNotification);
    }

    @PostMapping("/class/{classId}")
    public ResponseEntity<NotificationDto> sendClassNotification(@PathVariable Long classId, 
                                                                @Valid @RequestBody NotificationDto notificationDto) {
        NotificationDto classNotification = notificationService.sendClassNotification(classId, notificationDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(classNotification);
    }

    @PutMapping("/{id}")
    public ResponseEntity<NotificationDto> updateNotification(@PathVariable Long id, 
                                                             @Valid @RequestBody NotificationDto notificationDto) {
        NotificationDto updatedNotification = notificationService.updateNotification(id, notificationDto);
        return ResponseEntity.ok(updatedNotification);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        notificationService.deleteNotification(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getNotificationStats() {
        Map<String, Object> stats = notificationService.getNotificationStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/scheduled/due")
    public ResponseEntity<List<NotificationDto>> getScheduledNotificationsDue() {
        List<NotificationDto> notifications = notificationService.getScheduledNotificationsDue();
        return ResponseEntity.ok(notifications);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }
}