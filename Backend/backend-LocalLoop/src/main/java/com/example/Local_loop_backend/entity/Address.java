package com.example.Local_loop_backend.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "addresses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Address {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String addressLine;
    private String city;
    private String state;
    private String pincode;

    private Double latitude;
    private Double longitude;

    private Boolean isDefault = false;   // useful for delivery or primary address

    // MANY ADDRESSES BELONG TO ONE USER
    @JsonBackReference
    @ManyToOne
    @JoinColumn(name = "user_id")   // FK in addresses table
    private User user;
}
