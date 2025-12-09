package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.dto.request.AddressRequest;
import com.example.Local_loop_backend.dto.response.AddressResponse;
import com.example.Local_loop_backend.service.AddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/address")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @PostMapping("/add/{userId}")
    public ResponseEntity<AddressResponse> addAddress(
            @PathVariable UUID userId,
            @RequestBody AddressRequest req
    ) {
        return ResponseEntity.ok(addressService.addAddress(userId, req));
    }

    @PutMapping("/update/{addressId}")
    public ResponseEntity<AddressResponse> updateAddress(
            @PathVariable UUID addressId,
            @RequestBody AddressRequest req
    ) {
        return ResponseEntity.ok(addressService.updateAddress(addressId, req));
    }

    @DeleteMapping("/delete/{addressId}")
    public ResponseEntity<?> deleteAddress(@PathVariable UUID addressId) {

        addressService.deleteAddress(addressId);

        return ResponseEntity.ok(
                Map.of("message", "Address deleted successfully")
        );
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AddressResponse>> getUserAddresses(@PathVariable UUID userId) {
        return ResponseEntity.ok(addressService.getAddresses(userId));
    }
}
