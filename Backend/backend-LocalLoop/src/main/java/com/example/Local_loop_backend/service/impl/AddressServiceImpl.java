package com.example.Local_loop_backend.service.impl;

import com.example.Local_loop_backend.dto.request.AddressRequest;
import com.example.Local_loop_backend.dto.response.AddressResponse;
import com.example.Local_loop_backend.entity.Address;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.exception.AddressNotFoundException;
 import com.example.Local_loop_backend.exception.GeocodingException;
import com.example.Local_loop_backend.exception.UserNotFoundException;
import com.example.Local_loop_backend.mapper.AddressMapper;
import com.example.Local_loop_backend.repository.AddressRepository;
import com.example.Local_loop_backend.repository.UserRepository;
import com.example.Local_loop_backend.service.AddressService;
import com.example.Local_loop_backend.service.GeocodingService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AddressServiceImpl implements AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final GeocodingService geocodingService;

    @Override
    public AddressResponse addAddress(UUID userId, AddressRequest req) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found with ID: " + userId));

        Address address = AddressMapper.toEntity(req);
        address.setUser(user);

        // Build full address string
        String fullAddress = req.getAddressLine() + ", " + req.getCity() + ", " + req.getState() + ", " + req.getPincode();

        double[] coords = geocodingService.getLatLong(fullAddress);

        if (coords == null) {
            throw new GeocodingException("Invalid address. Unable to fetch coordinates.");
        }

        address.setLatitude(coords[0]);
        address.setLongitude(coords[1]);

        // ---- AUTO DEFAULT LOGIC ----
        boolean userHasNoAddress = user.getAddresses() == null || user.getAddresses().isEmpty();

        if (userHasNoAddress) {
            address.setIsDefault(true);
        } else {
            if (Boolean.TRUE.equals(req.getIsDefault())) {
                user.getAddresses().forEach(a -> a.setIsDefault(false));
                address.setIsDefault(true);
            } else {
                address.setIsDefault(false);
            }
        }
        // -----------------------------

        addressRepository.save(address);

        return AddressMapper.toResponse(address);
    }

    @Override
    public AddressResponse updateAddress(UUID addressId, AddressRequest req) {

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new AddressNotFoundException("Address not found"));

        if (req.getAddressLine() != null) address.setAddressLine(req.getAddressLine());
        if (req.getCity() != null) address.setCity(req.getCity());
        if (req.getState() != null) address.setState(req.getState());
        if (req.getPincode() != null) address.setPincode(req.getPincode());

        double[] coords = geocodingService.getLatLong(
                address.getAddressLine() + ", " + address.getCity() + ", " + address.getState() + ", " + address.getPincode()
        );
        if (coords != null) {
            address.setLatitude(coords[0]);
            address.setLongitude(coords[1]);
        }

        if (req.getIsDefault() != null && req.getIsDefault()) {
            address.getUser().getAddresses().forEach(a -> a.setIsDefault(false));
            address.setIsDefault(true);
        }

        return AddressMapper.toResponse(addressRepository.save(address));
    }

    @Override
    @Transactional
    public void deleteAddress(UUID addressId) {
        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));

        UUID userId = address.getUser().getId();
        boolean wasDefault = address.getIsDefault();

        // Step 1: delete the address
        addressRepository.delete(address);

        // Step 2: if deleted address was default, set a new default
        if (wasDefault) {
            List<Address> remainingAddresses = addressRepository.findByUserId(userId);

            if (!remainingAddresses.isEmpty()) {
                Address newDefault = remainingAddresses.get(0);
                newDefault.setIsDefault(true);
                addressRepository.save(newDefault);
            }
        }
    }


    @Override
    public List<AddressResponse> getAddresses(UUID userId) {
        return addressRepository.findByUserId(userId)
                .stream()
                .map(AddressMapper::toResponse)
                .toList();
    }
}
