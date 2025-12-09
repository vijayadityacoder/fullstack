package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.dto.request.UserProfileUpdateRequest;
import com.example.Local_loop_backend.dto.response.UserResponse;
import com.example.Local_loop_backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{id}")
    public ResponseEntity<?> getProfile(@PathVariable UUID id) {
        try {
            System.out.println("Getting profile for user ID: " + id);
            UserResponse user = userService.getUserProfile(id);
            System.out.println("User found: " + user.getFullName());
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            System.err.println("Error getting user profile: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public UserResponse updateUser(
            @PathVariable UUID id,
            @RequestBody UserProfileUpdateRequest req
    ) {
        return userService.updateUser(id, req);
    }
}
