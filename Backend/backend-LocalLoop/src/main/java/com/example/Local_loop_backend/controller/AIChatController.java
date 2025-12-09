package com.example.Local_loop_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class AIChatController {

    private final RestTemplate restTemplate;

    // Python chatbot URL
    private static final String PYTHON_CHATBOT_URL = "http://localhost:5000/ask";

    @PostMapping("/ask")
    public ResponseEntity<?> askChatbot(@RequestBody Map<String, Object> body) {
//        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        System.out.println("Authentication: " + SecurityContextHolder.getContext().getAuthentication());
        System.out.println("Principal: " + SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        String email;
        if (auth != null && auth.isAuthenticated() &&
                !(auth instanceof AnonymousAuthenticationToken)) {
            email = auth.getName();
        } else {
            email = "anonymous"; // or null
        }
        body.put("userEmail", email);

        if (!body.containsKey("query")) {
            return ResponseEntity.badRequest().body("Missing 'query' key");
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            // CALL PYTHON CHATBOT
            ResponseEntity<String> pythonResponse =
                    restTemplate.postForEntity(PYTHON_CHATBOT_URL, entity, String.class);

            return ResponseEntity.ok(pythonResponse.getBody());

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("Chatbot Service Error: " + e.getMessage());
        }
    }
}
