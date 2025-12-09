package com.example.Local_loop_backend.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.example.Local_loop_backend.dto.request.ItemRequest;
import com.example.Local_loop_backend.dto.response.ItemResponse;
import com.example.Local_loop_backend.entity.Address;
import com.example.Local_loop_backend.entity.Item;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.exception.*;
import com.example.Local_loop_backend.mapper.ItemMapper;
import com.example.Local_loop_backend.repository.AddressRepository;
import com.example.Local_loop_backend.repository.ItemRepository;
import com.example.Local_loop_backend.repository.UserRepository;
import com.example.Local_loop_backend.service.GeocodingService;
import com.example.Local_loop_backend.service.ItemService;
import com.example.Local_loop_backend.utils.FlaskSyncUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ItemServiceImpl implements ItemService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final Cloudinary cloudinary;
    private final GeocodingService geocodingService;
    private final FlaskSyncUtil flaskSyncUtil;




    @Override
    public ItemResponse addItem(ItemRequest request, MultipartFile[] images, User owner) {

        Item item = new Item();

        item.setName(request.getName());
        item.setCategory(request.getCategory());
        item.setCondition(request.getCondition());
        item.setAvailable(request.getAvailable() != null ? request.getAvailable() : true);

        if (request.getDescription() != null && !request.getDescription().isBlank())
            item.setDescription(request.getDescription());

        if (request.getSubcategory() != null && !request.getSubcategory().isBlank())
            item.setSubcategory(request.getSubcategory());

        if (request.getPickupInstructions() != null && !request.getPickupInstructions().isBlank())
            item.setPickupInstructions(request.getPickupInstructions());

//        if (request.getMaxBorrowDays() != null)
//            item.setMaxBorrowDays(request.getMaxBorrowDays());

        item.setDepositAmount(request.getDepositAmount());


        // ---------- ADDRESS HANDLING ----------
        if (request.getAddressId() != null) {

            Address address = addressRepository.findById(request.getAddressId())
                    .orElseThrow(() -> new AddressNotFoundException("Address not found"));

            if (!address.getUser().getId().equals(owner.getId()))
                throw new UnauthorizedActionException("Address does not belong to this user");

            item.setAddressLine(address.getAddressLine());
            item.setCity(address.getCity());
            item.setState(address.getState());
            item.setPincode(address.getPincode());
            item.setLatitude(address.getLatitude());
            item.setLongitude(address.getLongitude());

        } else {

            item.setAddressLine(request.getAddressLine());
            item.setCity(request.getCity());
            item.setState(request.getState());
            item.setPincode(request.getPincode());

            String fullAddress = buildFullAddress(
                    request.getAddressLine(), request.getCity(),
                    request.getState(), request.getPincode()
            );

            double[] coords = geocodingService.getLatLong(fullAddress);

            if (coords == null)
                throw new GeocodingException("Unable to fetch coordinates for item location");

            item.setLatitude(coords[0]);
            item.setLongitude(coords[1]);
        }


        // ---------- IMAGE UPLOAD ----------
        if (images != null && images.length > 0) {
            List<String> uploadedUrls = Arrays.stream(images)
                    .parallel()  // parallel upload for speed
                    .map(this::uploadToCloudinary)
                    .collect(Collectors.toList());
            item.setPhotos(uploadedUrls);
        }

        item.setOwner(owner);

        Item savedItem = itemRepository.save(item);
        flaskSyncUtil.refreshEmbeddings();
        return ItemMapper.toItemResponse(savedItem);

    }


    // ===================================================
    // ⭐ UNIFIED FILTER METHOD (replaces search, category, radius, price)
    // ===================================================
    @Override
    public List<ItemResponse> getFilteredItems(
            User currentUser,
            Double radius,
            String search,
            String category,
            Double minPrice,
            Double maxPrice,
            String sort
    ) {

        List<Item> items = itemRepository.findAll();

        // Exclude own items
        if (currentUser != null) {
            items = items.stream()
                    .filter(i -> !i.getOwner().getId().equals(currentUser.getId()))
                    .toList();
        }

        // Search
        if (search != null && !search.isBlank()) {
            items = items.stream()
                    .filter(i -> i.getName().toLowerCase().contains(search.toLowerCase()))
                    .toList();
        }

        // Category
        if (category != null && !category.isBlank()) {
            items = items.stream()
                    .filter(i -> i.getCategory().equalsIgnoreCase(category))
                    .toList();
        }

        // Price
        if (minPrice != null) {
            items = items.stream()
                    .filter(i -> i.getDepositAmount() != null && i.getDepositAmount() >= minPrice)
                    .toList();
        }

        if (maxPrice != null) {
            items = items.stream()
                    .filter(i -> i.getDepositAmount() != null && i.getDepositAmount() <= maxPrice)
                    .toList();
        }

        // Radius filter
        if (radius != null && currentUser != null && currentUser.getAddresses() != null) {

            Address address = getDefaultAddress(currentUser);
            double userLat = safe(address.getLatitude());
            double userLon = safe(address.getLongitude());

            items = items.stream()
                    .filter(i -> distance(
                            userLat, userLon,
                            safe(i.getLatitude()), safe(i.getLongitude())
                    ) <= radius)
                    .toList();
        }

        // Sorting
        if (sort != null) {

            if (sort.equalsIgnoreCase("price_asc")) {
                items = items.stream()
                        .sorted(Comparator.comparing(i -> safe(i.getDepositAmount())))
                        .toList();

            } else if (sort.equalsIgnoreCase("price_desc")) {
                items = items.stream()
                        .sorted(Comparator.comparing((Item i) -> safe(i.getDepositAmount())).reversed())
                        .toList();

            } else if (sort.equalsIgnoreCase("distance") && currentUser != null) {
                items = sortByDistance(items, currentUser);
            }
        } else {
            items = sortByDistance(items, currentUser);
        }

        return items.stream()
                .map(ItemMapper::toItemResponse)
                .collect(Collectors.toList());
    }







    @Override
    public ItemResponse getItemById(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ItemNotFoundException("Item not found"));
        return ItemMapper.toItemResponse(item);
    }



    @Override
    public ItemResponse updateItem(Long id, ItemRequest request, MultipartFile[] images, User owner) {

        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ItemNotFoundException("Item not found"));

        if (!item.getOwner().getId().equals(owner.getId()))
            throw new UnauthorizedActionException("You cannot update this item");

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory());
        item.setSubcategory(request.getSubcategory());
        item.setCondition(request.getCondition());
        item.setAvailable(request.getAvailable());
//        item.setAvailableFrom(request.getAvailableFrom());
//        item.setAvailableTo(request.getAvailableTo());
        item.setDepositAmount(request.getDepositAmount());
//        item.setMaxBorrowDays(request.getMaxBorrowDays());
        item.setPickupInstructions(request.getPickupInstructions());

        // UPDATE ADDRESS - Always regenerate coordinates
        String fullAddress = buildFullAddress(
                request.getAddressLine(), request.getCity(),
                request.getState(), request.getPincode()
        );

        double[] coords = geocodingService.getLatLong(fullAddress);
        if (coords == null)
            throw new GeocodingException("Invalid address");

        item.setLatitude(coords[0]);
        item.setLongitude(coords[1]);

        if (images != null && images.length > 0) {
            List<String> uploaded = Arrays.stream(images)
                    .map(this::uploadToCloudinary)
                    .toList();
            item.setPhotos(uploaded);
        }

        Item updated = itemRepository.save(item);
        flaskSyncUtil.refreshEmbeddings();
        return ItemMapper.toItemResponse(updated);

    }


    @Override
    public void deleteItem(Long id, User owner) {

        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ItemNotFoundException("Item not found"));

        if (!item.getOwner().getId().equals(owner.getId()))
            throw new UnauthorizedActionException("You cannot delete this item");

        itemRepository.delete(item);
        flaskSyncUtil.refreshEmbeddings();

    }




    private List<Item> sortByDistance(List<Item> items, User user) {

        if (user == null || user.getAddresses() == null || user.getAddresses().isEmpty()) {
            System.out.println("User or addresses null - returning unsorted");
            return items;
        }

        Address address = getDefaultAddress(user);
        System.out.println("Sorting by distance from: " + address.getLatitude() + ", " + address.getLongitude());
        double userLat = safe(address.getLatitude());
        double userLon = safe(address.getLongitude());

        return items.stream()
                .sorted(Comparator.comparingDouble(i ->
                        distance(userLat, userLon,
                                safe(i.getLatitude()), safe(i.getLongitude()))
                ))
                .collect(Collectors.toList());
    }

    private Address getDefaultAddress(User user) {
        return user.getAddresses().stream()
                .filter(a -> Boolean.TRUE.equals(a.getIsDefault()))
                .findFirst()
                .orElse(user.getAddresses().get(0));
    }

    private String buildFullAddress(String line, String city, String state, String pin) {
        return (line == null ? "" : line) +
                (city == null ? "" : ", " + city) +
                (state == null ? "" : ", " + state) +
                (pin == null ? "" : " " + pin);
    }

    private double safe(Double value) {
        return value == null ? 0.0 : value;
    }

    // Haversine distance (km)
    private double distance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371;

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    }

    private String uploadToCloudinary(MultipartFile file) {
        try {
            return cloudinary.uploader()
                    .upload(file.getBytes(), ObjectUtils.emptyMap())
                    .get("secure_url").toString();
        } catch (IOException e) {
            throw new ImageUploadException("Image upload failed: " + e.getMessage());
        }
    }
}