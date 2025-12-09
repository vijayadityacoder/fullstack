package com.example.Local_loop_backend.repository;

import com.example.Local_loop_backend.Enum.TransactionStatus;
import com.example.Local_loop_backend.entity.BorrowTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface BorrowTransactionRepository extends JpaRepository  <BorrowTransaction, Long> {

    List<BorrowTransaction> findByBorrowerIdAndFinalStatus(UUID id, TransactionStatus status);

    List<BorrowTransaction> findByLenderIdAndFinalStatus(UUID id, TransactionStatus status);
}
