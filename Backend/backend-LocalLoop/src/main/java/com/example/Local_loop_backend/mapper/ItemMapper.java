package com.example.Local_loop_backend.mapper;

import com.example.Local_loop_backend.dto.response.ItemResponse;
import com.example.Local_loop_backend.entity.Item;
import lombok.experimental.UtilityClass;

@UtilityClass
public class ItemMapper {

    public ItemResponse toItemResponse(Item item) {
        ItemResponse response = new ItemResponse();

        response.setId(item.getId());
        response.setName(item.getName());
        response.setDescription(item.getDescription());
        response.setCategory(item.getCategory());
        response.setCondition(item.getCondition());
        response.setAvailable(item.getAvailable());
//        response.setAvailableFrom(item.getAvailableFrom());
//        response.setAvailableTo(item.getAvailableTo());
//        response.setMaxBorrowDays(item.getMaxBorrowDays());
        response.setDepositAmount(item.getDepositAmount());
        response.setPickupInstructions(item.getPickupInstructions());

        response.setAddressLine(item.getAddressLine());
        response.setCity(item.getCity());
        response.setState(item.getState());
        response.setPincode(item.getPincode());
        response.setLatitude(item.getLatitude());
        response.setLongitude(item.getLongitude());

        response.setPhotos(item.getPhotos());

        if (item.getOwner() != null) {
            response.setOwnerName(item.getOwner().getFullName());
            response.setOwnerEmail(item.getOwner().getEmail());
            response.setOwnerId(item.getOwner().getId());
        } else {
            response.setOwnerName("Unknown Owner");
            response.setOwnerEmail("No email");
            response.setOwnerId(null);
        }

        return response;
    }
}
