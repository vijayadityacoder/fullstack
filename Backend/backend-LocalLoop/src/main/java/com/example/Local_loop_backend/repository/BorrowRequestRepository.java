package com.example.Local_loop_backend.repository;

import com.example.Local_loop_backend.entity.BorrowRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface BorrowRequestRepository extends JpaRepository<BorrowRequest, Long> {
    List<BorrowRequest> findByLenderId(UUID id);
    List<BorrowRequest> findByRequesterId(UUID id);
}
