package com.example.Local_loop_backend.service;

import com.example.Local_loop_backend.dto.request.BorrowRequestDTO;
import com.example.Local_loop_backend.entity.BorrowRequest;
import com.example.Local_loop_backend.entity.BorrowTransaction;
import com.example.Local_loop_backend.entity.User;

import java.util.List;

public interface BorrowRequestService {
    BorrowRequest createBorrowRequest(BorrowRequestDTO dto, User requester);
    List<BorrowRequest> getRequestsForLender(User lender);
    List<BorrowRequest> getRequestsForBorrower(User borrower);
    BorrowTransaction approveRequest(Long requestId, User lender);
    String rejectRequest(Long requestId, User lender);
}
