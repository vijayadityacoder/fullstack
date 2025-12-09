package com.example.Local_loop_backend.service.impl;

import com.example.Local_loop_backend.dto.request.RatingRequest;
import com.example.Local_loop_backend.entity.*;
import com.example.Local_loop_backend.exception.*;
import com.example.Local_loop_backend.repository.*;
import com.example.Local_loop_backend.service.RatingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RatingServiceImpl implements RatingService {

    private final BorrowTransactionRepository transactionRepo;
    private final ItemRatingRepository ratingRepo;
    private final ItemRepository itemRepo;

    @Override
    public String rateItem(RatingRequest req, User user) {

        BorrowTransaction txn = transactionRepo.findById(req.getTransactionId())
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found"));

        if (!txn.getBorrower().getId().equals(user.getId()))
            throw new UnauthorizedActionException("You can rate only items you borrowed");

        if (!txn.getFinalStatus().name().equals("COMPLETED"))
            throw new RuntimeException("You can rate only after item return");

        // Prevent duplicate rating
        if (ratingRepo.findByTransactionId(req.getTransactionId()).isPresent())
            throw new RuntimeException("You already rated this item");

        ItemRating rating = new ItemRating();
        rating.setRating(req.getRating());
        rating.setReview(req.getReview());
        rating.setItem(txn.getItem());
        rating.setUser(user);
        rating.setTransaction(txn);

        ratingRepo.save(rating);

        // Update item's average rating
        Item item = txn.getItem();
        double total = item.getAverageRating() * item.getTotalRatings();
        total += req.getRating();

        item.setTotalRatings(item.getTotalRatings() + 1);
        item.setAverageRating(total / item.getTotalRatings());

        itemRepo.save(item);

        return "Rating submitted successfully!";
    }
}
