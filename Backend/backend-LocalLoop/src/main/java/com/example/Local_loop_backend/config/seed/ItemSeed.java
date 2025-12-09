package com.example.Local_loop_backend.config.seed;

import lombok.Data;
import java.util.List;

@Data
public class ItemSeed {

    private String name;
    private String description;
    private String category;
    private String subcategory;
    private String condition;
    private Boolean available;

    private Double depositAmount;
    private String pickupInstructions;

    private String addressLine;
    private String city;
    private String state;
    private String pincode;

    private Double latitude;
    private Double longitude;

    private List<String> photos;

    private String ownerEmail;
}
