package com.example.transaction.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String senderUserId;
    private String receiverUserId;

    @Column(columnDefinition = "TEXT")
    private String senderDataJson; // Cached data from /me

    @Column(columnDefinition = "TEXT")
    private String receiverDataJson; // Cached data from /me

    private BigDecimal amount;
    
    private String status = "PENDING"; // PENDING, DONE, CANCELLED

    private LocalDateTime timestamp = LocalDateTime.now();

    public Transaction() {}

    public Transaction(String senderUserId, String receiverUserId, String senderDataJson, String receiverDataJson, BigDecimal amount) {
        this.senderUserId = senderUserId;
        this.receiverUserId = receiverUserId;
        this.senderDataJson = senderDataJson;
        this.receiverDataJson = receiverDataJson;
        this.amount = amount;
    }

    public Long getId() { return id; }
    public String getSenderUserId() { return senderUserId; }
    public String getReceiverUserId() { return receiverUserId; }
    public String getSenderDataJson() { return senderDataJson; }
    public String getReceiverDataJson() { return receiverDataJson; }
    public BigDecimal getAmount() { return amount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getTimestamp() { return timestamp; }
}