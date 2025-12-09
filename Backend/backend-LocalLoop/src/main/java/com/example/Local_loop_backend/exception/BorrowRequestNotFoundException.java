package com.example.Local_loop_backend.exception;

public class BorrowRequestNotFoundException extends RuntimeException {
    public BorrowRequestNotFoundException(String message) {
        super(message);
    }
}
