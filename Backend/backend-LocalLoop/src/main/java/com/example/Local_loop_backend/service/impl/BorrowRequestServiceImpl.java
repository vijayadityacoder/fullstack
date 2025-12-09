package com.example.Local_loop_backend.service.impl;

import com.example.Local_loop_backend.Enum.RequestStatus;
import com.example.Local_loop_backend.dto.request.BorrowRequestDTO;
import com.example.Local_loop_backend.entity.BorrowRequest;
import com.example.Local_loop_backend.entity.BorrowTransaction;
import com.example.Local_loop_backend.entity.Item;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.exception.*;
import com.example.Local_loop_backend.repository.BorrowRequestRepository;
import com.example.Local_loop_backend.repository.BorrowTransactionRepository;
import com.example.Local_loop_backend.repository.ItemRepository;
import com.example.Local_loop_backend.service.BorrowRequestService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BorrowRequestServiceImpl implements BorrowRequestService {

    private final BorrowRequestRepository borrowRequestRepo;
    private final BorrowTransactionRepository transactionRepo;
    private final ItemRepository itemRepo;

    @Override
    public BorrowRequest createBorrowRequest(BorrowRequestDTO dto, User requester) {

        Item item = itemRepo.findById(dto.getItemId())
                .orElseThrow(() -> new ItemNotFoundException("Item not found"));

        if (!item.getAvailable())
            throw new ItemUnavailableException("Item is already borrowed by someone or not available at the moment");

        if (item.getOwner().getId().equals(requester.getId()))
            throw new UnauthorizedActionException("You cannot request your own item");

        BorrowRequest req = new BorrowRequest();
        req.setItem(item);
        req.setRequester(requester);
        req.setLender(item.getOwner());
        req.setBorrowFrom(dto.getBorrowFrom());
        req.setBorrowTo(dto.getBorrowTo());
        return borrowRequestRepo.save(req);
    }

    @Override
    public List<BorrowRequest> getRequestsForLender(User lender) {
        List<BorrowRequest> list = borrowRequestRepo.findByLenderId(lender.getId());
        Collections.reverse(list);
        return list;
    }

    @Override
    public List<BorrowRequest> getRequestsForBorrower(User borrower) {
        List<BorrowRequest> list = borrowRequestRepo.findByRequesterId(borrower.getId());
        Collections.reverse(list);
        return list;
    }

    @Override
    public BorrowTransaction approveRequest(Long requestId, User lender) {

        BorrowRequest req = borrowRequestRepo.findById(requestId)
                .orElseThrow(() -> new BorrowRequestNotFoundException("Request not found"));

        if (!req.getLender().getId().equals(lender.getId()))
            throw new UnauthorizedActionException("You cannot approve this request");

        if (req.getStatus() != RequestStatus.PENDING)
            throw new RequestAlreadyProcessedException("Request already processed");

        // Approve request
        req.setStatus(RequestStatus.APPROVED);
        borrowRequestRepo.save(req);

        // Mark item unavailable
        Item item = req.getItem();
        item.setAvailable(false);
        itemRepo.save(item);

        // Create borrow transaction
        BorrowTransaction txn = new BorrowTransaction();
        txn.setBorrowRequest(req);
        txn.setItem(item);
        txn.setBorrower(req.getRequester());
        txn.setLender(req.getLender());

        return transactionRepo.save(txn);
    }

    @Override
    public String rejectRequest(Long requestId, User lender) {

        BorrowRequest req = borrowRequestRepo.findById(requestId)
                .orElseThrow(() -> new BorrowRequestNotFoundException("Request not found"));

        if (!req.getLender().getId().equals(lender.getId()))
            throw new UnauthorizedActionException("You cannot reject this request");

        req.setStatus(RequestStatus.REJECTED);
        borrowRequestRepo.save(req);

        return "Request rejected successfully";
    }
}
