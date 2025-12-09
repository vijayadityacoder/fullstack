package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.dto.request.RatingRequest;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.repository.UserRepository;
import com.example.Local_loop_backend.service.RatingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/rating")
@RequiredArgsConstructor
public class RatingController {

    private final RatingService ratingService;
    private final UserRepository userRepository;

    @PostMapping("/add")
    public ResponseEntity<?> addRating(@RequestBody RatingRequest req) {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(ratingService.rateItem(req, user));
    }
}
