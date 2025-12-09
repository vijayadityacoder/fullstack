package com.example.Local_loop_backend.utils;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class FlaskSyncUtil {

    private final RestTemplate restTemplate = new RestTemplate();

    public void refreshEmbeddings() {
        try {
            restTemplate.postForObject("http://localhost:5000/refresh", null, String.class);
            System.out.println("🔥 Python embeddings refreshed!");
        } catch (Exception e) {
            System.out.println("⚠️ Failed refreshing Python: " + e.getMessage());
        }
    }
}
