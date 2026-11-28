package com.example.transaction.controller;

import com.example.transaction.interceptor.UserContext;
import com.example.transaction.model.Notification;
import com.example.transaction.model.Transaction;
import com.example.transaction.model.Wallet;
import com.example.transaction.repository.NotificationRepository;
import com.example.transaction.repository.TransactionRepository;
import com.example.transaction.repository.WalletRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/operations")
public class TransferController {

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationRepository notificationRepository;
    private final ObjectMapper objectMapper;

    public TransferController(WalletRepository walletRepository,
                              TransactionRepository transactionRepository,
                              NotificationRepository notificationRepository) {
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.notificationRepository = notificationRepository;
        this.objectMapper = new ObjectMapper();
    }

    @GetMapping("/transaction")
    public ResponseEntity<List<Map<String, Object>>> getMyTransactions() {
        String userId = UserContext.getUserId();
        List<Transaction> transactions = transactionRepository.findBySenderUserIdOrReceiverUserId(userId, userId);

            List<Map<String, Object>> response = transactions.stream().map(tx -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", tx.getId());
            map.put("senderUserId", tx.getSenderUserId());
            map.put("receiverUserId", tx.getReceiverUserId());
            map.put("amount", tx.getAmount());
            map.put("status", tx.getStatus());
            map.put("createdAt", tx.getTimestamp());

            try {
                if (tx.getSenderDataJson() != null) {
                    map.put("senderData", objectMapper.readValue(tx.getSenderDataJson(), Map.class));
                }
                if (tx.getReceiverDataJson() != null) {
                    map.put("receiverData", objectMapper.readValue(tx.getReceiverDataJson(), Map.class));
                }
            } catch (Exception e) {
                map.put("senderData", Map.of("id", tx.getSenderUserId()));
                map.put("receiverData", Map.of("id", tx.getReceiverUserId()));
            }

            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/transaction/send")
    public ResponseEntity<?> sendTokens(@RequestBody Map<String, Object> requestBody) {
        String senderId = UserContext.getUserId();

        String receiveToken = (String) requestBody.get("receiveToken");
        Object amountObj = requestBody.get("amount");

        if (receiveToken == null || amountObj == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "receiveToken and amount are required"));
        }

        BigDecimal amount = new BigDecimal(amountObj.toString());
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Amount must be greater than zero"));
        }

        Wallet senderWallet = walletRepository.findById(senderId)
                .orElseGet(() -> walletRepository.save(new Wallet(senderId)));

        if (senderWallet.isDisabled()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Sender wallet is disabled"));
        }

        if (senderWallet.getTokens().compareTo(amount) < 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Insufficient tokens"));
        }

        Wallet receiverWallet = walletRepository.findByReceiveToken(receiveToken).orElse(null);
        if (receiverWallet == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Receiver not found"));
        }

        if (receiverWallet.isDisabled()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Receiver wallet is disabled"));
        }

        if (senderId.equals(receiverWallet.getUserId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Cannot send tokens to yourself"));
        }

        senderWallet.setTokens(senderWallet.getTokens().subtract(amount));
        senderWallet.setFrozenTokens(senderWallet.getFrozenTokens().add(amount));
        walletRepository.save(senderWallet);

        String senderDataJson = senderWallet.getUserDataJson() != null ? senderWallet.getUserDataJson() : "{\"id\":\"" + senderId + "\"}";
        String receiverDataJson = receiverWallet.getUserDataJson() != null ? receiverWallet.getUserDataJson() : "{\"id\":\"" + receiverWallet.getUserId() + "\"}";

        Transaction tx = new Transaction(senderId, receiverWallet.getUserId(), senderDataJson, receiverDataJson, amount);
        transactionRepository.save(tx);

        notificationRepository.save(new Notification(
                senderId,
                "Transfer Sent",
                "You sent " + amount + " tokens. Status: PENDING."
        ));
        notificationRepository.save(new Notification(
                receiverWallet.getUserId(),
                "Incoming Transfer",
                "You received a pending transfer of " + amount + " tokens."
        ));

        return ResponseEntity.ok(Map.of(
                "message", "Transaction pending",
                "transactionId", tx.getId(),
                "availableTokens", senderWallet.getTokens(),
                "frozenTokens", senderWallet.getFrozenTokens()
        ));
    }

    @PostMapping("/transaction/{id}/accept")
    public ResponseEntity<?> acceptTransaction(@PathVariable Long id) {
        String userId = UserContext.getUserId();

        Transaction tx = transactionRepository.findById(id).orElse(null);
        if (tx == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Transaction not found"));
        }

        if (!"PENDING".equals(tx.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Transaction is already " + tx.getStatus()));
        }

        if (!tx.getReceiverUserId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Only the designated receiver can accept this transaction"));
        }

        Wallet senderWallet = walletRepository.findById(tx.getSenderUserId()).orElse(null);
        Wallet receiverWallet = walletRepository.findById(tx.getReceiverUserId()).orElse(null);

        if (senderWallet == null || receiverWallet == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Associated wallets not found"));
        }

        if (senderWallet.getFrozenTokens().compareTo(tx.getAmount()) < 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Sender does not have enough frozen tokens anymore"));
        }

        senderWallet.setFrozenTokens(senderWallet.getFrozenTokens().subtract(tx.getAmount()));
        receiverWallet.setTokens(receiverWallet.getTokens().add(tx.getAmount()));

        walletRepository.save(senderWallet);
        walletRepository.save(receiverWallet);

        tx.setStatus("DONE");
        transactionRepository.save(tx);

        notificationRepository.save(new Notification(
                tx.getSenderUserId(),
                "Transfer Accepted",
                "Your transfer of " + tx.getAmount() + " tokens was accepted."
        ));
        notificationRepository.save(new Notification(
                tx.getReceiverUserId(),
                "Transfer Completed",
                "You accepted " + tx.getAmount() + " tokens into your wallet."
        ));

        return ResponseEntity.ok(Map.of(
                "message", "Transaction accepted successfully",
                "transactionId", tx.getId(),
                "status", "DONE"
        ));
    }

    @PostMapping("/transaction/{id}/cancel")
    public ResponseEntity<?> cancelTransaction(@PathVariable Long id) {
        String userId = UserContext.getUserId();

        Transaction tx = transactionRepository.findById(id).orElse(null);
        if (tx == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Transaction not found"));
        }

        if (!"PENDING".equals(tx.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Transaction is already " + tx.getStatus()));
        }

        if (!tx.getSenderUserId().equals(userId) && !tx.getReceiverUserId().equals(userId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Unauthorized to cancel this transaction"));
        }

        Wallet senderWallet = walletRepository.findById(tx.getSenderUserId()).orElse(null);
        if (senderWallet != null && senderWallet.getFrozenTokens().compareTo(tx.getAmount()) >= 0) {
            senderWallet.setFrozenTokens(senderWallet.getFrozenTokens().subtract(tx.getAmount()));
            senderWallet.setTokens(senderWallet.getTokens().add(tx.getAmount()));
            walletRepository.save(senderWallet);
        }

        tx.setStatus("CANCELLED");
        transactionRepository.save(tx);

        notificationRepository.save(new Notification(
                tx.getSenderUserId(),
                "Transfer Cancelled",
                "Transfer of " + tx.getAmount() + " tokens was cancelled and refunded."
        ));
        notificationRepository.save(new Notification(
                tx.getReceiverUserId(),
                "Transfer Cancelled",
                "Pending transfer of " + tx.getAmount() + " tokens was cancelled."
        ));

        return ResponseEntity.ok(Map.of(
                "message", "Transaction cancelled successfully",
                "transactionId", tx.getId(),
                "status", "CANCELLED"
        ));
    }
}