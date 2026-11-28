package com.example.transaction.controller;

import com.example.transaction.interceptor.UserContext;
import com.example.transaction.model.Wallet;
import com.example.transaction.repository.WalletRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/operations/wallet")
public class WalletController {

    private final WalletRepository walletRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${auth.service.url:http://localhost:3000}")
    private String authServiceUrl;

    public WalletController(WalletRepository walletRepository) {
        this.walletRepository = walletRepository;
    }

    private void fetchAndSyncUserData(Wallet wallet, HttpServletRequest request) {
        try {
            String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
            if (authHeader != null) {
                HttpHeaders headers = new HttpHeaders();
                headers.set(HttpHeaders.AUTHORIZATION, authHeader);

                ResponseEntity<Object> response = restTemplate.exchange(
                        authServiceUrl + "/me",
                        HttpMethod.GET,
                        new HttpEntity<>(headers),
                        Object.class
                );

                if (response.getBody() instanceof Map) {
                    Map<?, ?> body = (Map<?, ?>) response.getBody();
                    StringBuilder sb = new StringBuilder("{");
                    int i = 0;
                    for (Map.Entry<?, ?> entry : body.entrySet()) {
                        sb.append("\"").append(entry.getKey()).append("\":\"").append(entry.getValue()).append("\"");
                        if (++i < body.size()) sb.append(",");
                    }
                    sb.append("}");
                    wallet.setUserDataJson(sb.toString());
                }
            }
        } catch (Exception e) {
            // Keep existing userDataJson if node service fails
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<Wallet> getProfile(HttpServletRequest request) {
        String userId = UserContext.getUserId();
        Wallet wallet = walletRepository.findById(userId)
                .orElseGet(() -> walletRepository.save(new Wallet(userId)));

        fetchAndSyncUserData(wallet, request);
        walletRepository.save(wallet);

        return ResponseEntity.ok(wallet);
    }

    @PostMapping("/regenerate-token")
    public ResponseEntity<Wallet> regenerateToken(HttpServletRequest request) {
        String userId = UserContext.getUserId();
        Wallet wallet = walletRepository.findById(userId)
                .orElseGet(() -> walletRepository.save(new Wallet(userId)));
        
        wallet.setReceiveToken(UUID.randomUUID().toString());
        fetchAndSyncUserData(wallet, request);
        walletRepository.save(wallet);
        
        return ResponseEntity.ok(wallet);
    }

    @PostMapping("/toggle-wallet")
    public ResponseEntity<Wallet> toggleWallet(HttpServletRequest request) {
        String userId = UserContext.getUserId();
        Wallet wallet = walletRepository.findById(userId)
                .orElseGet(() -> walletRepository.save(new Wallet(userId)));
        
        wallet.setDisabled(!wallet.isDisabled());
        fetchAndSyncUserData(wallet, request);
        walletRepository.save(wallet);
        
        return ResponseEntity.ok(wallet);
    }
}
