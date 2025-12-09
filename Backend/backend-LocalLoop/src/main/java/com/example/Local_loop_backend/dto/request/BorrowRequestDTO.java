package com.example.Local_loop_backend.dto.request;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BorrowRequestDTO {
    private Long itemId;
    private LocalDateTime borrowFrom;
    private LocalDateTime borrowTo;
}

