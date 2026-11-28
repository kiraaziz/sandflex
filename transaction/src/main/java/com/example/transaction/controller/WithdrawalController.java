package com.example.transaction.controller;

import com.example.transaction.interceptor.UserContext;
import com.example.transaction.model.Wallet;
import com.example.transaction.model.Withdrawal;
import com.example.transaction.repository.WalletRepository;
import com.example.transaction.repository.WithdrawalRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/operations/withdrawal")
public class WithdrawalController {

    private final WithdrawalRepository withdrawalRepository;
    private final WalletRepository walletRepository;

    public WithdrawalController(WithdrawalRepository withdrawalRepository, WalletRepository walletRepository) {
        this.withdrawalRepository = withdrawalRepository;
        this.walletRepository = walletRepository;
    }

    // 1. Request withdrawal: move tokens to frozenTokens, status PENDING
    @PostMapping("/request")
    @Transactional
    public ResponseEntity<?> requestWithdrawal(@RequestBody Map<String, Object> requestBody) {
        String userId = UserContext.getUserId();

        Object amountObj = requestBody.get("amount");
        String note = (String) requestBody.get("note");
        String destinationAccount = (String) requestBody.get("destinationAccount");

        if (amountObj == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "amount is required"));
        }
        if (destinationAccount == null || destinationAccount.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "destinationAccount is required"));
        }

        BigDecimal amount;
        try {
            amount = new BigDecimal(amountObj.toString());
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "amount is not a valid number"));
        }
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Amount must be greater than zero"));
        }

        Wallet wallet = walletRepository.findById(userId)
                .orElseGet(() -> walletRepository.save(new Wallet(userId)));

        if (wallet.isDisabled()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Wallet is disabled"));
        }

        if (wallet.getTokens().compareTo(amount) < 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Insufficient tokens for withdrawal"));
        }

        // Deduct from available, add to frozen
        wallet.setTokens(wallet.getTokens().subtract(amount));
        wallet.setFrozenTokens(wallet.getFrozenTokens().add(amount));
        walletRepository.save(wallet);

        Withdrawal withdrawal = new Withdrawal(userId, amount, destinationAccount.trim(), note);
        withdrawalRepository.save(withdrawal);

        return ResponseEntity.ok(Map.of(
                "message", "Withdrawal requested successfully",
                "withdrawalId", withdrawal.getId(),
                "status", withdrawal.getStatus(),
                "availableTokens", wallet.getTokens(),
                "frozenTokens", wallet.getFrozenTokens()
        ));
    }

    // 2. List withdrawals of current user
    @GetMapping
    public ResponseEntity<List<Withdrawal>> getMyWithdrawals() {
        String userId = UserContext.getUserId();
        return ResponseEntity.ok(withdrawalRepository.findByUserId(userId));
    }

    // 3. Cancel: refund frozenTokens back to tokens, mark CANCELLED
    @PostMapping("/{id}/cancel")
    @Transactional
    public ResponseEntity<?> cancelWithdrawal(@PathVariable Long id) {
        String userId = UserContext.getUserId();

        Withdrawal withdrawal = withdrawalRepository.findById(id).orElse(null);
        if (withdrawal == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Withdrawal request not found"));
        }

        if (!withdrawal.getUserId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Unauthorized to cancel this withdrawal"));
        }

        if (!"PENDING".equals(withdrawal.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error",
                    "Can only cancel PENDING requests. Current status: " + withdrawal.getStatus()));
        }

        Wallet wallet = walletRepository.findById(userId).orElse(null);
        if (wallet != null && wallet.getFrozenTokens().compareTo(withdrawal.getAmount()) >= 0) {
            wallet.setFrozenTokens(wallet.getFrozenTokens().subtract(withdrawal.getAmount()));
            wallet.setTokens(wallet.getTokens().add(withdrawal.getAmount()));
            walletRepository.save(wallet);
        }

        withdrawal.setStatus("CANCELLED");
        withdrawalRepository.save(withdrawal);

        return ResponseEntity.ok(Map.of(
                "message", "Withdrawal cancelled successfully",
                "withdrawalId", withdrawal.getId(),
                "status", withdrawal.getStatus()
        ));
    }
}