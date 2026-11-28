package com.example.transaction.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "wallets")
public class Wallet {

    @Id
    private String userId;
    
    private BigDecimal tokens = BigDecimal.ZERO;
    private BigDecimal frozenTokens = BigDecimal.ZERO;
    private boolean disabled = false;
    private String receiveToken = UUID.randomUUID().toString();

    @Column(columnDefinition = "TEXT")
    private String userDataJson; // Cached user info (name, email, etc.) from /me

    public Wallet() {}

    public Wallet(String userId) {
        this.userId = userId;
    }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public BigDecimal getTokens() { return tokens; }
    public void setTokens(BigDecimal tokens) { this.tokens = tokens; }

    public BigDecimal getFrozenTokens() { return frozenTokens; }
    public void setFrozenTokens(BigDecimal frozenTokens) { this.frozenTokens = frozenTokens; }

    public boolean isDisabled() { return disabled; }
    public void setDisabled(boolean disabled) { this.disabled = disabled; }

    public String getReceiveToken() { return receiveToken; }
    public void setReceiveToken(String receiveToken) { this.receiveToken = receiveToken; }

    public String getUserDataJson() { return userDataJson; }
    public void setUserDataJson(String userDataJson) { this.userDataJson = userDataJson; }
}