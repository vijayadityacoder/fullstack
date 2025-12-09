package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.dto.request.BorrowRequestDTO;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.security.CustomUserDetails;
import com.example.Local_loop_backend.service.BorrowRequestService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.SQLOutput;

@Slf4j
@RestController
@RequestMapping("/api/borrow-requests")
@RequiredArgsConstructor
public class BorrowRequestController {

    private final BorrowRequestService borrowRequestService;

    @PostMapping
    public ResponseEntity<?> createRequest(
            @RequestBody BorrowRequestDTO requestDto,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {

        User user = userDetails.getUser();

        return ResponseEntity.ok(borrowRequestService.createBorrowRequest(requestDto, user));
    }

    @GetMapping("/lender")
    public ResponseEntity<?> getRequestsForLender( @AuthenticationPrincipal CustomUserDetails userDetails) {
        User user = userDetails.getUser();
        return ResponseEntity.ok(borrowRequestService.getRequestsForLender(user));
    }

    @GetMapping("/borrower")
    public ResponseEntity<?> getRequestsForBorrower(@AuthenticationPrincipal CustomUserDetails userDetails) {
        User user = userDetails.getUser();
        return ResponseEntity.ok(borrowRequestService.getRequestsForBorrower(user));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveRequest(@PathVariable Long id,@AuthenticationPrincipal CustomUserDetails userDetails) {
        User user = userDetails.getUser();
        return ResponseEntity.ok(borrowRequestService.approveRequest(id, user));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<?> rejectRequest(@PathVariable Long id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        User user = userDetails.getUser();
        return ResponseEntity.ok(borrowRequestService.rejectRequest(id, user));
    }
}
