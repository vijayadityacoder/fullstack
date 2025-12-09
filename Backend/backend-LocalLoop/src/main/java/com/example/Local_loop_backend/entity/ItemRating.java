package com.example.Local_loop_backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ItemRating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int rating;   // 1–5 stars
    private String review;

    @ManyToOne
    private User user;   // Who rated?

    @ManyToOne
    private Item item;   // Which item?

    @OneToOne
    private BorrowTransaction transaction;  // Rating allowed only after completion
}
