package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.exception.InvalidImageException;
import com.example.Local_loop_backend.exception.UserNotFoundException;
import com.example.Local_loop_backend.repository.UserRepository;
import com.example.Local_loop_backend.service.ProfileImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileImageService profileImageService;
    private final UserRepository userRepository;

    @PostMapping("/upload-image")
    public ResponseEntity<?> uploadProfileImage(@RequestParam("image") MultipartFile file) {

        // Get current user
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        // Validate file
        if (file == null || file.isEmpty()) {
            throw new InvalidImageException("Please select a file to upload");
        }

        if (file.getContentType() == null || !file.getContentType().startsWith("image/")) {
            throw new InvalidImageException("Please upload a valid image file");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new InvalidImageException("File size must be less than 5MB");
        }

        // Upload to Cloudinary
        String imageUrl = profileImageService.uploadProfileImage(file);

        // Save to user
        user.setProfileImageUrl(imageUrl);
        userRepository.save(user);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Profile image uploaded successfully",
                        "imageUrl", imageUrl
                )
        );
    }

    @DeleteMapping("/delete-image")
    public ResponseEntity<?> deleteProfileImage() {

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        user.setProfileImageUrl(null);
        userRepository.save(user);

        return ResponseEntity.ok(
                Map.of("message", "Profile image deleted successfully")
        );
    }
}
