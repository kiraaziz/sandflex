package com.example.transaction.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "withdrawals")
public class Withdrawal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;
    private BigDecimal amount;
    
    private String status = "PENDING"; // PENDING, ACCEPTED, REJECTED
    
    @Column(columnDefinition = "TEXT")
    private String note;

    private LocalDateTime timestamp = LocalDateTime.now();

    public Withdrawal() {}

    public Withdrawal(String userId, BigDecimal amount, String note) {
        this.userId = userId;
        this.amount = amount;
        this.note = note;
    }

    public Long getId() { return id; }
    public String getUserId() { return userId; }
    public BigDecimal getAmount() { return amount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getNote() { return note; }
    public LocalDateTime getTimestamp() { return timestamp; }
}