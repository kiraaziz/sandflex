
package com.example.transaction.interceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.servlet.HandlerInterceptor;
import java.util.Map;

@Component
public class AuthInterceptor implements HandlerInterceptor {
    private final WebClient webClient;

    @Value("${auth.service.url}")
    private String authServiceUrl;

    public AuthInterceptor(WebClient webClient) {
        this.webClient = webClient;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\":\"Unauthorized\"}");
            return false;
        }

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = webClient.get()
                    .uri(authServiceUrl + "/me")
                    .header(HttpHeaders.AUTHORIZATION, authHeader)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            if (responseBody != null && responseBody.containsKey("message")) {
                @SuppressWarnings("unchecked")
                Map<String, Object> user = (Map<String, Object>) responseBody.get("message");
                UserContext.setUserId((String) user.get("id"));
                return true;
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.getWriter().write("{\"error\":\"Unauthorized\"}");
        return false;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        UserContext.clear();
    }
}
