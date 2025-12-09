package com.example.Local_loop_backend.service.impl;

import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.Local_loop_backend.dto.request.LoginRequest;
import com.example.Local_loop_backend.dto.request.SignupRequest;
import com.example.Local_loop_backend.dto.request.UserProfileUpdateRequest;
import com.example.Local_loop_backend.dto.response.UserResponse;
import com.example.Local_loop_backend.entity.Address;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.exception.AlreadyExistsException;
import com.example.Local_loop_backend.exception.UserNotFoundException;
import com.example.Local_loop_backend.exception.ValidationException;
import com.example.Local_loop_backend.exception.GeocodingException;
import com.example.Local_loop_backend.mapper.AddressMapper;
import com.example.Local_loop_backend.repository.AddressRepository;
import com.example.Local_loop_backend.repository.UserRepository;
import com.example.Local_loop_backend.service.GeocodingService;
import com.example.Local_loop_backend.service.UserService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;
    private final GeocodingService geocodingService;

    @Override
    public UserResponse register(SignupRequest request) {

        // Validate required fields
        if (request.getEmail() == null || request.getPhoneNumber() == null || request.getPassword() == null) {
            throw new ValidationException("Email, Phone and Password are required");
        }

        // Check for duplicates
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AlreadyExistsException("Email already registered");
        }
        if (userRepository.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new AlreadyExistsException("Phone number already registered");
        }

        // Create User
        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .isVerified(true)
                .build();

        user = userRepository.save(user);

        // Create address if provided
        if (request.getAddressLine() != null && request.getCity() != null) {

            Address address = Address.builder()
                    .addressLine(request.getAddressLine())
                    .city(request.getCity())
                    .state(request.getState())
                    .pincode(request.getPincode())
                    .isDefault(true)
                    .user(user)
                    .build();

            String fullAddress = request.getAddressLine() + ", " +
                    request.getCity() + ", " +
                    request.getState() + ", " +
                    request.getPincode();

            double[] coords = geocodingService.getLatLong(fullAddress);
            if (coords == null) {
                throw new GeocodingException("Unable to fetch address coordinates");
            }

            address.setLatitude(coords[0]);
            address.setLongitude(coords[1]);

            addressRepository.save(address);
        }

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .isVerified(user.getIsVerified())
                .build();
    }

    @Override
    public UserResponse authenticate(LoginRequest request) {

        if (request.getEmailOrPhone() == null || request.getPassword() == null) {
            throw new ValidationException("Email/Phone and password are required");
        }

        Optional<User> opt = userRepository.findByEmail(request.getEmailOrPhone());

        if (opt.isEmpty()) {
            opt = userRepository.findByPhoneNumber(request.getEmailOrPhone());
        }

        if (opt.isEmpty()) {
            throw new UserNotFoundException("User not found");
        }

        User user = opt.get();

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new ValidationException("Invalid credentials");
        }

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .isVerified(user.getIsVerified())
                .addresses(
                        user.getAddresses()
                                .stream()
                                .map(AddressMapper::toResponse)
                                .collect(Collectors.toList())
                )
                .build();
    }

    @Override
    public UserResponse getUserProfile(UUID userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .profileImageUrl(user.getProfileImageUrl())
                .isVerified(user.getIsVerified())
                .items(user.getItems())
                .created_at(user.getCreatedAt())
                .updated_at(user.getUpdatedAt())
                .addresses(user.getAddresses()
                        .stream()
                        .map(AddressMapper::toResponse)
                        .collect(Collectors.toList()))
                .build();
    }

    @Override
    public UserResponse updateUser(UUID userId, UserProfileUpdateRequest req) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        if (req.getFullName() != null)
            user.setFullName(req.getFullName());
        if (req.getPhoneNumber() != null)
            user.setPhoneNumber(req.getPhoneNumber());

        userRepository.save(user);

        return getUserProfile(userId);
    }
}
