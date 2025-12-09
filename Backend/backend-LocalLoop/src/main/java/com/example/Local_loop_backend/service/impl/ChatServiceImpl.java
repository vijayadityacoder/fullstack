package com.example.Local_loop_backend.service.impl;

import com.example.Local_loop_backend.entity.Chat;
import com.example.Local_loop_backend.entity.Message;
import com.example.Local_loop_backend.repository.ChatRepository;
import com.example.Local_loop_backend.repository.MessageRepository;
import com.example.Local_loop_backend.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatServiceImpl implements ChatService {
    
    @Autowired
    private ChatRepository chatRepository;
    
    @Autowired
    private MessageRepository messageRepository;
    
    @Override
    public Chat startChat(Long itemId, String ownerId, String borrowerId) {
        // Check if chat already exists
        Chat existingChat = chatRepository.findByItemIdAndOwnerIdAndBorrowerId(itemId.toString(), ownerId, borrowerId);
        
        if (existingChat != null) {
            return existingChat;
        }
        
        // Create new chat
        Chat newChat = new Chat();
        newChat.setItemId(itemId.toString());
        newChat.setOwnerId(ownerId);
        newChat.setBorrowerId(borrowerId);
        return chatRepository.save(newChat);
    }
    
    @Override
    public List<Chat> getUserChats(String userId) {
        return chatRepository.findAll().stream()
                .filter(chat -> chat.getOwnerId().equals(userId) || chat.getBorrowerId().equals(userId))
                .collect(java.util.stream.Collectors.toList());
    }
    
    @Override
    public Chat getChatById(Long chatId) {
        return chatRepository.findById(chatId)
                .orElseThrow(() -> new RuntimeException("Chat not found"));
    }
    
    @Override
    public List<Message> getChatMessages(Long chatId) {
        return messageRepository.findByChatIdOrderByCreatedAtAsc(chatId);
    }
    
    @Override
    public Message sendMessage(Long chatId, String senderId, String messageText) {
        Message message = new Message();
        message.setChatId(chatId);
        message.setSenderId(senderId);
        message.setMessage(messageText);
        return messageRepository.save(message);
    }
}