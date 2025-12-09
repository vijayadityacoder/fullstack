package com.example.Local_loop_backend.service;

import com.example.Local_loop_backend.entity.Chat;
import com.example.Local_loop_backend.entity.Message;
import java.util.List;

public interface ChatService {
    Chat startChat(Long itemId, String ownerId, String borrowerId);
    List<Chat> getUserChats(String userId);
    Chat getChatById(Long chatId);
    List<Message> getChatMessages(Long chatId);
    Message sendMessage(Long chatId, String messageText, String senderId);
}