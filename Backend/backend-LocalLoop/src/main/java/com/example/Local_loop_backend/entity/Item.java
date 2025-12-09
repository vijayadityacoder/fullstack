package com.example.Local_loop_backend.entity;

import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;



import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "items")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;
    private String category;
    private String subcategory;
    private String condition;
    private Boolean available = true;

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

    private Double averageRating = 0.0;
    private Integer totalRatings = 0;


    @ElementCollection
    private List<String> photos;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"items", "addresses", "passwordHash"})
    private User owner;



}
