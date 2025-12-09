package com.example.Local_loop_backend.dto.response;

import com.example.Local_loop_backend.entity.Address;
import lombok.*;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddressResponse {
    private UUID id;
    private String addressLine;
    private String city;
    private String state;
    private String pincode;
    private Boolean isDefault;
    private Double latitude;
    private Double longitude;

    public AddressResponse(Address address) {
        this.id = address.getId();
        this.addressLine = address.getAddressLine();
        this.city = address.getCity();
        this.state = address.getState();
        this.pincode = address.getPincode();
        this.isDefault = address.getIsDefault();
        this.latitude = address.getLatitude();
        this.longitude = address.getLongitude();
    }
}
