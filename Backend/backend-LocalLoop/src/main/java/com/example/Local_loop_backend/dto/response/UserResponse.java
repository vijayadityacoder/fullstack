package com.example.Local_loop_backend.dto.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import com.example.Local_loop_backend.entity.Item;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserResponse {
    private UUID id;
    private String fullName;
    private String email;

    private String phoneNumber;
    private Boolean isVerified;
    private List<Item> items;
    private List<AddressResponse> addresses;
    private String profileImageUrl;
    private LocalDateTime updated_at;
    private LocalDateTime created_at;

}
