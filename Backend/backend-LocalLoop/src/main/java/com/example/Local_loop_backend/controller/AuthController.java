package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.dto.request.LoginRequest;
import com.example.Local_loop_backend.dto.request.SignupRequest;
import com.example.Local_loop_backend.dto.response.LoginResponse;
import com.example.Local_loop_backend.dto.response.UserResponse;
import com.example.Local_loop_backend.security.JwtTokenUtil;
import com.example.Local_loop_backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final JwtTokenUtil jwtTokenUtil;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest request) {
        UserResponse user = userService.register(request);
        return ResponseEntity.ok(user);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        UserResponse user = userService.authenticate(request);
        String subject = user.getEmail() != null ? user.getEmail() : user.getPhoneNumber();
        String token = jwtTokenUtil.generateToken(subject);
        return ResponseEntity.ok(new LoginResponse(token, user));
    }
}
