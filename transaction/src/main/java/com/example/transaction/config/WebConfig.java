package com.example.transaction.config;

import com.example.transaction.interceptor.AuthInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final AuthInterceptor authInterceptor;

    public WebConfig(AuthInterceptor authInterceptor) {
        this.authInterceptor = authInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/api/operations/**")
                .excludePathPatterns(
                        "/api/docs/**",
                        "/docs-api/**",
                        "/docs-api",
                        "/swagger-ui/**",
                        "/v3/api-docs/**"
                );
    }
}
