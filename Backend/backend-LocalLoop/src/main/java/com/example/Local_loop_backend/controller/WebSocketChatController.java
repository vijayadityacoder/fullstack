package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.dto.response.ChatMessage;
import com.example.Local_loop_backend.entity.Chat;
import com.example.Local_loop_backend.entity.Message;
import com.example.Local_loop_backend.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class WebSocketChatController {

    private final SimpMessagingTemplate template;
    
    @Autowired
    private ChatService chatService;

    public WebSocketChatController(SimpMessagingTemplate template) {
        this.template = template;
    }

    @MessageMapping("chat/private")
    public void sendPrivate(ChatMessage msg) {
        try {
            System.out.println("📨 Received WebSocket message: " + msg.getContent() + " from " + msg.getSenderId());
            
            // Save message to database first
            Message savedMessage = chatService.sendMessage(msg.getChatId(), msg.getSenderId(), msg.getContent());
            
            // Get chat participants to determine receiver
            Chat chat = chatService.getChatById(msg.getChatId());
            String receiverId = chat.getOwnerId().equals(msg.getSenderId()) ? chat.getBorrowerId() : chat.getOwnerId();
            
            System.out.println("🔍 Chat details - Owner: " + chat.getOwnerId() + ", Borrower: " + chat.getBorrowerId());
            System.out.println("🔍 Sender: " + msg.getSenderId() + ", Determined receiver: " + receiverId);
            
            System.out.println("🎯 Sending to receiverId: " + receiverId + " and senderId: " + msg.getSenderId());
            
            // Create response with saved message data
            ChatMessage response = new ChatMessage();
            response.setSenderId(savedMessage.getSenderId());
            response.setReceiverId(receiverId);
            response.setContent(savedMessage.getMessage());
            response.setTimestamp(System.currentTimeMillis());
            response.setChatId(savedMessage.getChatId());
            
            // Send to both users
            System.out.println("📤 Sending to receiver: /user/" + receiverId + "/queue/messages");
            template.convertAndSendToUser(receiverId, "/queue/messages", response);
            
            System.out.println("📤 Sending to sender: /user/" + msg.getSenderId() + "/queue/messages");
            template.convertAndSendToUser(msg.getSenderId(), "/queue/messages", response);
            
            // DEBUG: Also broadcast to all subscribers
            // System.out.println("📢 Broadcasting to /topic/messages for debugging");
            // template.convertAndSend("/topic/messages", response);
            
            System.out.println("✅ Message sent to both users successfully");
            
        } catch (Exception e) {
            System.err.println("❌ Error saving/sending message: " + e.getMessage());
            e.printStackTrace();
        }
    }
}