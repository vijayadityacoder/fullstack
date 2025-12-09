package com.example.Local_loop_backend.mapper;

import com.example.Local_loop_backend.dto.request.AddressRequest;
import com.example.Local_loop_backend.dto.response.AddressResponse;
import com.example.Local_loop_backend.entity.Address;

public class AddressMapper {

    public static Address toEntity(AddressRequest req) {
        return Address.builder()
                .addressLine(req.getAddressLine())
                .city(req.getCity())
                .state(req.getState())
                .pincode(req.getPincode())
                .isDefault(req.getIsDefault() != null && req.getIsDefault())
                .build();
    }

    public static AddressResponse toResponse(Address address) {
        return AddressResponse.builder()
                .id(address.getId())
                .addressLine(address.getAddressLine())
                .city(address.getCity())
                .state(address.getState())
                .pincode(address.getPincode())
                .latitude(address.getLatitude())
                .longitude(address.getLongitude())
                .isDefault(address.getIsDefault())
                .build();
    }
}
