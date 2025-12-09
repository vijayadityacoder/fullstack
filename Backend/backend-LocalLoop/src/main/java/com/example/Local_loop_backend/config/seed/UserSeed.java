package com.example.Local_loop_backend.config.seed;

import lombok.Data;

@Data
public class UserSeed {
    private String fullName;
    private String email;
    private String password;
    private String phoneNumber;

    private String addressLine;
    private String city;
    private String state;
    private String pincode;
}
