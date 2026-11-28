package com.example.transaction.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;
    private String title;

    @Column(columnDefinition = "TEXT")
    private String text;

    private boolean isViewed = false;
    private LocalDateTime timestamp = LocalDateTime.now();

    public Notification() {}

    public Notification(String userId, String title, String text) {
        this.userId = userId;
        this.title = title;
        this.text = text;
    }

    public Long getId() { return id; }
    public String getUserId() { return userId; }
    public String getTitle() { return title; }
    public String getText() { return text; }
    public boolean isViewed() { return isViewed; }
    public void setViewed(boolean viewed) { isViewed = viewed; }
    public LocalDateTime getTimestamp() { return timestamp; }
}