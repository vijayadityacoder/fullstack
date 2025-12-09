package com.example.Local_loop_backend.dto.request;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class ItemRequest {
    private String name;
    private String description;
    private String category;
    private String subcategory;
    private String condition;
    private Boolean available;
    private UUID addressId;

//
//    private LocalDateTime availableFrom;
//    private LocalDateTime availableTo;
//    private Integer maxBorrowDays;
    private Double depositAmount;
    private String pickupInstructions;

    private String addressLine;
    private String city;
    private String state;
    private String pincode;


}
