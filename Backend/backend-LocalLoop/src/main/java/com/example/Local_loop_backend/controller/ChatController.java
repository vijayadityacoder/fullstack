package com.example.Local_loop_backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.Local_loop_backend.entity.Chat;
import com.example.Local_loop_backend.entity.Message;
import com.example.Local_loop_backend.service.ChatService;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ChatController {

    @Autowired
    private ChatService chatService;

    @PostMapping("/start")
    public ResponseEntity<?> startChat(@RequestBody Map<String, Object> request) {
        try {
            Long itemId = Long.valueOf(request.get("itemId").toString());
            String ownerId = request.get("ownerId").toString();
            String borrowerId = request.get("borrowerId").toString();
            
            System.out.println("Starting chat: itemId=" + itemId + ", ownerId=" + ownerId + ", borrowerId=" + borrowerId);
            
            Chat chat = chatService.startChat(itemId, ownerId, borrowerId);
            
            return ResponseEntity.ok(Map.of("chatId", chat.getId(), "message", "Chat started successfully"));
        } catch (Exception e) {
            System.err.println("Error starting chat: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Failed to start chat: " + e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserChats(@PathVariable String userId) {
        try {
            return ResponseEntity.ok(chatService.getUserChats(userId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to get user chats");
        }
    }

    @GetMapping("/{chatId}/messages")
    public ResponseEntity<List<Message>> getChatMessages(@PathVariable Long chatId) {
        List<Message> messages = chatService.getChatMessages(chatId);
        return ResponseEntity.ok(messages);
    }

    @GetMapping("/{chatId}/details")
    public ResponseEntity<?> getChatDetails(@PathVariable Long chatId) {
        try {
            Chat chat = chatService.getChatById(chatId);
            return ResponseEntity.ok(Map.of(
                "chatId", chat.getId(),
                "ownerId", chat.getOwnerId(),
                "borrowerId", chat.getBorrowerId(),
                "itemId", chat.getItemId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Chat not found");
        }
    }
}