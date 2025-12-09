package com.example.Local_loop_backend.service.impl;

import com.example.Local_loop_backend.Enum.DeliveryStatus;
import com.example.Local_loop_backend.Enum.ReturnStatus;
import com.example.Local_loop_backend.Enum.TransactionStatus;
import com.example.Local_loop_backend.entity.BorrowTransaction;
import com.example.Local_loop_backend.entity.Item;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.exception.TransactionNotFoundException;
import com.example.Local_loop_backend.exception.UnauthorizedActionException;
import com.example.Local_loop_backend.repository.BorrowTransactionRepository;
import com.example.Local_loop_backend.repository.ItemRepository;
import com.example.Local_loop_backend.service.BorrowTransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BorrowTransactionServiceImpl implements BorrowTransactionService {

    private final BorrowTransactionRepository transactionRepo;
    private final ItemRepository itemRepo;

    @Override
    public List<BorrowTransaction> getActiveTransactionsForBorrower(User user) {
        return transactionRepo.findByBorrowerIdAndFinalStatus(
                user.getId(), TransactionStatus.IN_PROGRESS
        );
    }

    @Override
    public List<BorrowTransaction> getActiveTransactionsForLender(User user) {
        return transactionRepo.findByLenderIdAndFinalStatus(
                user.getId(), TransactionStatus.IN_PROGRESS
        );
    }

    @Override
    public BorrowTransaction markReadyForPickup(Long transactionId, User lender) {

        BorrowTransaction tx = validateTransaction(transactionId);

        if (!tx.getLender().getId().equals(lender.getId())) {
            throw new UnauthorizedActionException("You are not the lender for this transaction");
        }

        tx.setPickupStatus(DeliveryStatus.WAITING_FOR_PICKUP);

        return transactionRepo.save(tx);
    }

    @Override
    public BorrowTransaction markPickedUp(Long transactionId, User borrower) {

        BorrowTransaction tx = validateTransaction(transactionId);

        if (!tx.getBorrower().getId().equals(borrower.getId())) {
            throw new UnauthorizedActionException("You are not the borrower for this transaction");
        }

        tx.setPickupStatus(DeliveryStatus.PICKED_UP);
        tx.setActualPickupTime(LocalDateTime.now());

        return transactionRepo.save(tx);
    }

    @Override
    public BorrowTransaction markReadyForReturn(Long transactionId, User borrower) {

        BorrowTransaction tx = validateTransaction(transactionId);

        if (!tx.getBorrower().getId().equals(borrower.getId())) {
            throw new UnauthorizedActionException("You are not the borrower for this transaction");
        }

        tx.setReturnStatus(ReturnStatus.WAITING_FOR_RETURN);
        return transactionRepo.save(tx);
    }

    @Override
    public BorrowTransaction markReturned(Long transactionId, User lender) {

        BorrowTransaction tx = validateTransaction(transactionId);

        if (!tx.getLender().getId().equals(lender.getId())) {
            throw new UnauthorizedActionException("You are not the lender for this transaction");
        }

        tx.setReturnStatus(ReturnStatus.RETURNED);
        tx.setActualReturnTime(LocalDateTime.now());
        tx.setFinalStatus(TransactionStatus.COMPLETED);

        // Make item available again
        Item item = tx.getItem();
        item.setAvailable(true);
        itemRepo.save(item);

        return transactionRepo.save(tx);
    }

    // HELPER METHOD — always use custom exception
    private BorrowTransaction validateTransaction(Long id) {
        return transactionRepo.findById(id)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found"));
    }
}
