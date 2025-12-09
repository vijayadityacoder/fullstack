package com.example.Local_loop_backend.service;

import java.util.UUID;

import com.example.Local_loop_backend.dto.request.LoginRequest;
import com.example.Local_loop_backend.dto.request.SignupRequest;
import com.example.Local_loop_backend.dto.request.UserProfileUpdateRequest;
import com.example.Local_loop_backend.dto.response.UserResponse;

public interface UserService {
    UserResponse register(SignupRequest request) ;

    UserResponse authenticate(LoginRequest request) ;

    UserResponse getUserProfile(UUID userId);

    UserResponse updateUser(UUID userId, UserProfileUpdateRequest req);
}
