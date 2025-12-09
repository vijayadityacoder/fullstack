package com.example.Local_loop_backend.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class ChatWebSocketHandler implements WebSocketHandler {

    private final ObjectMapper objectMapper = new ObjectMapper();
    
    // Store sessions by chatId
    private final ConcurrentHashMap<String, CopyOnWriteArraySet<WebSocketSession>> chatSessions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        System.out.println("WebSocket connection established: " + session.getUri());
        String chatId = extractChatId(session);
        if (chatId != null) {
            chatSessions.computeIfAbsent(chatId, k -> new CopyOnWriteArraySet<>()).add(session);
            System.out.println("WebSocket connected for chat: " + chatId + ", Session: " + session.getId());
        } else {
            System.out.println("Failed to extract chatId from URI: " + session.getUri());
        }
    }

    @Override
    public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) throws Exception {
        // Handle incoming messages if needed
        System.out.println("Received message: " + message.getPayload());
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        System.err.println("WebSocket transport error: " + exception.getMessage());
        session.close();
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) throws Exception {
        String chatId = extractChatId(session);
        if (chatId != null) {
            CopyOnWriteArraySet<WebSocketSession> sessions = chatSessions.get(chatId);
            if (sessions != null) {
                sessions.remove(session);
                if (sessions.isEmpty()) {
                    chatSessions.remove(chatId);
                }
            }
            System.out.println("WebSocket disconnected for chat: " + chatId + ", Session: " + session.getId());
        }
    }

    @Override
    public boolean supportsPartialMessages() {
        return false;
    }

    // Broadcast message to all sessions in a chat
    public void broadcastMessage(String chatId, Object message) {
        CopyOnWriteArraySet<WebSocketSession> sessions = chatSessions.get(chatId);
        if (sessions != null) {
            String messageJson;
            try {
                messageJson = objectMapper.writeValueAsString(message);
            } catch (Exception e) {
                System.err.println("Failed to serialize message: " + e.getMessage());
                return;
            }

            sessions.removeIf(session -> {
                try {
                    if (session.isOpen()) {
                        session.sendMessage(new TextMessage(messageJson));
                        return false;
                    } else {
                        return true; // Remove closed sessions
                    }
                } catch (IOException e) {
                    System.err.println("Failed to send message to session: " + e.getMessage());
                    return true; // Remove failed sessions
                }
            });
        }
    }

    private String extractChatId(WebSocketSession session) {
        String uri = session.getUri().getPath();
        System.out.println("WebSocket URI: " + uri);
        // Extract chatId from /ws/chat/{chatId}
        String[] parts = uri.split("/");
        System.out.println("URI parts: " + java.util.Arrays.toString(parts));
        if (parts.length >= 4 && "ws".equals(parts[1]) && "chat".equals(parts[2])) {
            String chatId = parts[3];
            System.out.println("Extracted chatId: " + chatId);
            return chatId;
        }
        return null;
    }
}