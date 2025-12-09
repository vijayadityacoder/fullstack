package com.example.Local_loop_backend.service;

import com.example.Local_loop_backend.dto.request.RatingRequest;
import com.example.Local_loop_backend.entity.User;

public interface RatingService {
    String rateItem(RatingRequest request, User user);
}
