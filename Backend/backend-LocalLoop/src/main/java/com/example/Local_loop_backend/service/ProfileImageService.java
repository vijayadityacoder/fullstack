package com.example.Local_loop_backend.service;

import org.springframework.web.multipart.MultipartFile;

public interface ProfileImageService {
    String uploadProfileImage(MultipartFile file);
    void deleteProfileImage(String publicId);
}