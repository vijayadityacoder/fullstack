package com.example.Local_loop_backend.dto.request;

import lombok.Data;

@Data
public class UserProfileUpdateRequest {

    private String fullName;
//    private String profileImageUrl;
    private String phoneNumber;

}
