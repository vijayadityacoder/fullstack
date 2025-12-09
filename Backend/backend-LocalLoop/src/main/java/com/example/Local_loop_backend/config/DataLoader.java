package com.example.Local_loop_backend.config;

import com.example.Local_loop_backend.entity.Address;
import com.example.Local_loop_backend.entity.Item;
import com.example.Local_loop_backend.entity.User;

import com.example.Local_loop_backend.repository.AddressRepository;
import com.example.Local_loop_backend.repository.ItemRepository;
import com.example.Local_loop_backend.repository.UserRepository;

import com.example.Local_loop_backend.service.GeocodingService;
import com.example.Local_loop_backend.config.seed.UserSeed;
import com.example.Local_loop_backend.config.seed.ItemSeed;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final ItemRepository itemRepository;
    private final GeocodingService geocodingService;
    private final PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void run(String... args) throws Exception {

        if (userRepository.count() > 0) {
            System.out.println("⚠️ Data already exists — skipping load.");
            return;
        }

        System.out.println("🟢 Loading users & items...");
        loadUsers();
        loadItems();
        System.out.println("✅ Completed all seeding!");
    }

    // ------------------------- USERS LOADING ------------------------

    private void loadUsers() throws Exception {

        InputStream inputStream = getClass().getResourceAsStream("/users.json");

        List<UserSeed> users = objectMapper.readValue(
                inputStream,
                new TypeReference<>() {}
        );

        for (UserSeed seed : users) {

            User user = new User();
            user.setFullName(seed.getFullName());
            user.setEmail(seed.getEmail());
            user.setPasswordHash(passwordEncoder.encode(seed.getPassword()));
            user.setPhoneNumber(seed.getPhoneNumber());
            user.setIsVerified(true);
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());

            userRepository.save(user);

            // Create Address for this user
            String fullAddr = seed.getAddressLine() + ", " + seed.getCity() + ", " + seed.getState() + " " + seed.getPincode();
            double[] coords = geocodingService.getLatLong(fullAddr);

            Address a = new Address();
            a.setUser(user);
            a.setAddressLine(seed.getAddressLine());
            a.setCity(seed.getCity());
            a.setState(seed.getState());
            a.setPincode(seed.getPincode());
            a.setLatitude(coords[0]);
            a.setLongitude(coords[1]);
            a.setIsDefault(true);

            addressRepository.save(a);
        }

        System.out.println("✔ Users loaded: " + users.size());
    }

    // ------------------------- ITEMS LOADING ------------------------

    private void loadItems() throws Exception {

        InputStream inputStream = getClass().getResourceAsStream("/items.json");

        List<ItemSeed> items = objectMapper.readValue(
                inputStream,
                new TypeReference<>() {}
        );

        for (ItemSeed seed : items) {

            User owner = userRepository.findByEmail(seed.getOwnerEmail())
                    .orElseThrow(() -> new RuntimeException("❌ Owner not found: " + seed.getOwnerEmail()));

            Item item = new Item();
            item.setName(seed.getName());
            item.setDescription(seed.getDescription());
            item.setCategory(seed.getCategory());
            item.setSubcategory(seed.getSubcategory());
            item.setCondition(seed.getCondition());
            item.setAvailable(seed.getAvailable());
            item.setDepositAmount(seed.getDepositAmount());
            item.setPickupInstructions(seed.getPickupInstructions());

            item.setAddressLine(seed.getAddressLine());
            item.setCity(seed.getCity());
            item.setState(seed.getState());
            item.setPincode(seed.getPincode());
            item.setLatitude(seed.getLatitude());
            item.setLongitude(seed.getLongitude());

            item.setPhotos(seed.getPhotos());
            item.setOwner(owner);

            itemRepository.save(item);
        }

        System.out.println("✔ Items loaded: " + items.size());
    }
}
