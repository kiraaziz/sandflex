package com.example.transaction.controller;

import com.example.transaction.interceptor.UserContext;
import com.example.transaction.model.Notification;
import com.example.transaction.repository.NotificationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/operations")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    // Get all notifications for current user
    @GetMapping("/notifications")
    public ResponseEntity<List<Notification>> getMyNotifications() {
        String userId = UserContext.getUserId();
        return ResponseEntity.ok(notificationRepository.findByUserIdOrderByTimestampDesc(userId));
    }

    // Mark one notification as viewed
    @PostMapping("/notification/{id}/seen")
    public ResponseEntity<?> markAsSeen(@PathVariable Long id) {
        String userId = UserContext.getUserId();

        Notification notification = notificationRepository.findById(id).orElse(null);
        if (notification == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Notification not found"));
        }

        if (!notification.getUserId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Unauthorized"));
        }

        notification.setViewed(true);
        notificationRepository.save(notification);

        return ResponseEntity.ok(notification);
    }
}