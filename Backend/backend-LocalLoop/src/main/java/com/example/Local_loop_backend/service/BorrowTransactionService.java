package com.example.Local_loop_backend.service;

import com.example.Local_loop_backend.entity.BorrowTransaction;
import com.example.Local_loop_backend.entity.User;

import java.util.List;

public interface BorrowTransactionService {
    List<BorrowTransaction> getActiveTransactionsForBorrower(User user);
    List<BorrowTransaction> getActiveTransactionsForLender(User user);

    BorrowTransaction markReadyForPickup(Long transactionId, User lender);
    BorrowTransaction markPickedUp(Long transactionId, User borrower);
    BorrowTransaction markReadyForReturn(Long transactionId, User borrower);
    BorrowTransaction markReturned(Long transactionId, User lender);
}
