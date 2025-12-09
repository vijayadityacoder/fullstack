package com.example.Local_loop_backend.service;

import com.example.Local_loop_backend.dto.request.ItemRequest;
import com.example.Local_loop_backend.dto.response.ItemResponse;
import com.example.Local_loop_backend.entity.User;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ItemService {

    // Add new item
    ItemResponse addItem(ItemRequest request, MultipartFile[] images, User owner);

    // Update item
    ItemResponse updateItem(Long id, ItemRequest request, MultipartFile[] images, User owner);

    // Delete item
    void deleteItem(Long id, User owner);

    // Get item by ID
    ItemResponse getItemById(Long id);

    // ⭐ Unified filtering API
    List<ItemResponse> getFilteredItems(
            User currentUser,
            Double radius,
            String search,
            String category,
            Double minPrice,
            Double maxPrice,
            String sort
    );
}
