package com.example.Local_loop_backend.repository;

import com.example.Local_loop_backend.entity.ItemRating;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ItemRatingRepository extends JpaRepository<ItemRating, Long> {

    Optional<ItemRating> findByTransactionId(Long txnId);
}
