package com.example.Local_loop_backend.service;

import com.example.Local_loop_backend.dto.request.AddressRequest;
import com.example.Local_loop_backend.dto.response.AddressResponse;

import java.util.List;
import java.util.UUID;

public interface AddressService {
    AddressResponse addAddress(UUID userId, AddressRequest req);
    AddressResponse updateAddress(UUID userId, AddressRequest req);
    void deleteAddress(UUID userId);
    List<AddressResponse> getAddresses(UUID userId);
}
