package com.example.Local_loop_backend.dto.response;
import lombok.Data;

@Data
public class ChatMessage {
    private String senderId;
    private String receiverId;
    private String content;
    private long timestamp;
    private Long chatId;
}