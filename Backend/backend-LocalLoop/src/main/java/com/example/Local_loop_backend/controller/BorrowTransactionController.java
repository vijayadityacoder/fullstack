package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.service.BorrowTransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class BorrowTransactionController {

    private final BorrowTransactionService transactionService;

    @GetMapping("/borrower/active")
    public ResponseEntity<?> getActiveForBorrower(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(transactionService.getActiveTransactionsForBorrower(user));
    }

    @GetMapping("/lender/active")
    public ResponseEntity<?> getActiveForLender(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(transactionService.getActiveTransactionsForLender(user));
    }

    @PutMapping("/{id}/ready-for-pickup")
    public ResponseEntity<?> readyForPickup(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(transactionService.markReadyForPickup(id, user));
    }

    @PutMapping("/{id}/picked-up")
    public ResponseEntity<?> pickedUp(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(transactionService.markPickedUp(id, user));
    }

    @PutMapping("/{id}/ready-for-return")
    public ResponseEntity<?> readyForReturn(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(transactionService.markReadyForReturn(id, user));
    }

    @PutMapping("/{id}/returned")
    public ResponseEntity<?> markReturned(@PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(transactionService.markReturned(id, user));
    }
}
