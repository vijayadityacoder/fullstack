package com.example.Local_loop_backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
public class ItemResponse {
    private Long id;
    private String name;
    private String description;
    private String category;
    private String condition;
    private Boolean available;

//    private LocalDateTime availableFrom;
//    private LocalDateTime availableTo;
//    private Integer maxBorrowDays;
    private Double depositAmount;
    private String pickupInstructions;

    private String addressLine;
    private String city;
    private String state;
    private String pincode;

    private Double latitude;
    private Double longitude;
    private Double averageRating;
    private Integer totalRatings;


    private List<String> photos;
    private String ownerName;
    private String ownerEmail;
    private UUID ownerId;
}
