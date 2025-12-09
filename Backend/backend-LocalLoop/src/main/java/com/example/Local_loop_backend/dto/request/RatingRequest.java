package com.example.Local_loop_backend.dto.request;

import lombok.Data;

@Data
public class RatingRequest {
    private Long transactionId;
    private int rating;
    private String review;
}
