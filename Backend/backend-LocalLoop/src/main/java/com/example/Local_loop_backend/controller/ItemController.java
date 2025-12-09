package com.example.Local_loop_backend.controller;

import com.example.Local_loop_backend.dto.request.ItemRequest;
import com.example.Local_loop_backend.dto.response.ItemResponse;
import com.example.Local_loop_backend.entity.Item;
import com.example.Local_loop_backend.entity.User;
import com.example.Local_loop_backend.exception.UserNotFoundException;
import com.example.Local_loop_backend.mapper.ItemMapper;
import com.example.Local_loop_backend.repository.ItemRepository;
import com.example.Local_loop_backend.repository.UserRepository;
import com.example.Local_loop_backend.service.ItemService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;
    private final UserRepository userRepository;
    private final ItemRepository itemRepository;



    @PostMapping(value = "/add", consumes = {"multipart/form-data"})
    public ResponseEntity<?> addItem(
            @RequestPart("item") String itemJson,
            @RequestPart(value = "images", required = false) MultipartFile[] images
    ) throws Exception {

        ObjectMapper mapper = new ObjectMapper();
        mapper.findAndRegisterModules();
        ItemRequest itemRequest = mapper.readValue(itemJson, ItemRequest.class);

        User user = getCurrentUser();
        ItemResponse added = itemService.addItem(itemRequest, images, user);

        return ResponseEntity.ok(added);
    }



    @GetMapping("/all")
    public ResponseEntity<?> getAllItems(
            @RequestParam(required = false) Double radius,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sort    // price_asc, price_desc, distance
    ) {
        User user = getCurrentUserOrNull();

        List<ItemResponse> items = itemService.getFilteredItems(
                user, radius, search, category, minPrice, maxPrice, sort
        );

        return ResponseEntity.ok(items);
    }



    @GetMapping("/{id}")
    public ResponseEntity<?> getItemById(@PathVariable Long id) {
        return ResponseEntity.ok(itemService.getItemById(id));
    }



    @PutMapping(value = "/update/{id}", consumes = {"multipart/form-data"})
    public ResponseEntity<?> updateItem(
            @PathVariable Long id,
            @RequestPart("item") String itemJson,
            @RequestPart(value = "images", required = false) MultipartFile[] images
    ) throws Exception {

        ObjectMapper mapper = new ObjectMapper();
        mapper.findAndRegisterModules();
        ItemRequest itemRequest = mapper.readValue(itemJson, ItemRequest.class);

        User user = getCurrentUser();
        ItemResponse updated = itemService.updateItem(id, itemRequest, images, user);

        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteItem(@PathVariable Long id) {

        User user = getCurrentUser();
        itemService.deleteItem(id, user);

        return ResponseEntity.ok(Map.of("message", "Item deleted successfully"));
    }


    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found"));
    }

    private User getCurrentUserOrNull() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        System.out.println("AUTH USER = " + email);

        if (email == null || email.equals("anonymousUser"))
            return null;

        return userRepository.findByEmail(email).orElse(null);
    }
    @GetMapping("/all-raw")
    public ResponseEntity<?> getAllRawItems() {
        List<Item> items = itemRepository.findAll();

        List<ItemResponse> responses = items.stream()
                .map(ItemMapper::toItemResponse)
                .toList();

        return ResponseEntity.ok(responses);
    }

}
