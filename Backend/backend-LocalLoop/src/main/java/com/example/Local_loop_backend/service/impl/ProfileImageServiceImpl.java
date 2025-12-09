package com.example.Local_loop_backend.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.example.Local_loop_backend.exception.ImageDeleteException;
import com.example.Local_loop_backend.exception.ImageUploadException;
import com.example.Local_loop_backend.service.ProfileImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProfileImageServiceImpl implements ProfileImageService {

    private final Cloudinary cloudinary;

    @Override
    public String uploadProfileImage(MultipartFile file) {

        try {
            Map<String, Object> uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "local-loop/profiles",
                            "resource_type", "image"
                    )
            );

            return (String) uploadResult.get("secure_url");

        } catch (IOException e) {
            throw new ImageUploadException("Failed to upload image: " + e.getMessage());
        }
    }

    @Override
    public void deleteProfileImage(String publicId) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
        } catch (IOException e) {
            throw new ImageDeleteException("Failed to delete image: " + e.getMessage());
        }
    }
}
