package com.example.Local_loop_backend.dto.request;

import lombok.Data;

@Data
public class SignupRequest {
    private String fullName;
    private String email;
    private String phoneNumber;
    private String password;

    // Address fields
    private String addressLine;
    private String city;
    private String state;
    private String pincode;
}
