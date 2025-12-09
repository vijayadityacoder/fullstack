package com.example.Local_loop_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.Local_loop_backend.entity.Chat;

@Repository
public interface ChatRepository extends JpaRepository<Chat, Long> {
    Chat findByItemIdAndOwnerIdAndBorrowerId(String itemId, String ownerId, String borrowerId);
}