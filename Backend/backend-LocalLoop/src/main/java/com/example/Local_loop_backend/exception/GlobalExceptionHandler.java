package com.example.Local_loop_backend.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private ResponseEntity<ApiError> buildResponse(
            String code,
            String message,
            HttpStatus status,
            String path
    ) {
        ApiError error = ApiError.builder()
                .code(code)
                .message(message)
                .status(status.value())
                .timestamp(LocalDateTime.now())
                .path(path)
                .build();

        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ApiError> handleUserNotFound(UserNotFoundException ex, HttpServletRequest req) {
        return buildResponse(
                "USER_404",
                ex.getMessage(),
                HttpStatus.NOT_FOUND,
                req.getRequestURI()
        );
    }

    @ExceptionHandler(AlreadyExistsException.class)
    public ResponseEntity<ApiError> handleAlreadyExists(AlreadyExistsException ex, HttpServletRequest req) {
        return buildResponse(
                "USER_409",
                ex.getMessage(),
                HttpStatus.CONFLICT,
                req.getRequestURI()
        );
    }
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ApiError> handleValidation(ValidationException ex, HttpServletRequest req) {
        return buildResponse(
                "VALID_400",
                ex.getMessage(),
                HttpStatus.BAD_REQUEST,
                req.getRequestURI()
        );
    }
    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<ApiError> handleUsernameNotFound(UsernameNotFoundException ex, HttpServletRequest req) {
        return buildResponse(
                "USER_404",
                "User not found",
                HttpStatus.NOT_FOUND,
                req.getRequestURI()
        );
    }
    @ExceptionHandler(InvalidImageException.class)
    public ResponseEntity<ApiError> handleInvalidImage(InvalidImageException ex, HttpServletRequest req) {
        ApiError error = ApiError.builder()
                .code("INVALID_IMAGE_400")
                .message(ex.getMessage())
                .status(400)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(ImageUploadException.class)
    public ResponseEntity<ApiError> handleImageUpload(ImageUploadException ex, HttpServletRequest req) {
        ApiError error = ApiError.builder()
                .code("UPLOAD_FAILED_500")
                .message(ex.getMessage())
                .status(500)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    @ExceptionHandler(ImageDeleteException.class)
    public ResponseEntity<ApiError> handleImageDelete(ImageDeleteException ex, HttpServletRequest req) {
        ApiError error = ApiError.builder()
                .code("IMG_DELETE_500")
                .message(ex.getMessage())
                .status(500)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }


    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiError> handleBadCredentials(BadCredentialsException ex, HttpServletRequest req) {
        return buildResponse(
                "INVALID_401",
                "Invalid email or password",
                HttpStatus.UNAUTHORIZED,
                req.getRequestURI()
        );
    }

    @ExceptionHandler(ItemNotFoundException.class)
    public ResponseEntity<ApiError> handleItemNotFound(ItemNotFoundException ex, HttpServletRequest req) {
        ApiError error = ApiError.builder()
                .code("ITEM_404")
                .message(ex.getMessage())
                .status(404)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    @ExceptionHandler(UnauthorizedActionException.class)
    public ResponseEntity<ApiError> handleUnauthorized(UnauthorizedActionException ex, HttpServletRequest req) {
        ApiError error = ApiError.builder()
                .code("UNAUTHORIZED_403")
                .message(ex.getMessage())
                .status(403)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
    }
    @ExceptionHandler(GeocodingException.class)
    public ResponseEntity<ApiError> handleGeocodingError(
            GeocodingException ex, HttpServletRequest req) {

        ApiError error = ApiError.builder()
                .code("GEOCODING_FAILED")
                .message(ex.getMessage())
                .status(500)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
    @ExceptionHandler(TransactionNotFoundException.class)
    public ResponseEntity<ApiError> handleTransactionNotFound(
            TransactionNotFoundException ex, HttpServletRequest req) {

        ApiError error = ApiError.builder()
                .code("TXN_404")
                .message(ex.getMessage())
                .status(404)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }
    @ExceptionHandler(BorrowRequestNotFoundException.class)
    public ResponseEntity<ApiError> handleBorrowRequestNotFound(
            BorrowRequestNotFoundException ex, HttpServletRequest req) {

        ApiError error = ApiError.builder()
                .code("BORROW_REQUEST_404")
                .message(ex.getMessage())
                .status(404)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    @ExceptionHandler(ItemUnavailableException.class)
    public ResponseEntity<ApiError> handleItemUnavailable(
            ItemUnavailableException ex, HttpServletRequest req) {

        ApiError error = ApiError.builder()
                .code("ITEM_UNAVAILABLE")
                .message(ex.getMessage())
                .status(400)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(RequestAlreadyProcessedException.class)
    public ResponseEntity<ApiError> handleRequestProcessed(
            RequestAlreadyProcessedException ex, HttpServletRequest req) {

        ApiError error = ApiError.builder()
                .code("REQUEST_ALREADY_PROCESSED")
                .message(ex.getMessage())
                .status(400)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
    @ExceptionHandler(AddressNotFoundException.class)
    public ResponseEntity<ApiError> handleAddressNotFound(AddressNotFoundException ex, HttpServletRequest req) {
        ApiError error = ApiError.builder()
                .code("ADDRESS_404")
                .message(ex.getMessage())
                .status(404)
                .timestamp(LocalDateTime.now())
                .path(req.getRequestURI())
                .build();

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGeneral(Exception ex, HttpServletRequest req) {
        return buildResponse(
                "INTERNAL_500",
                "Something went wrong",
                HttpStatus.INTERNAL_SERVER_ERROR,
                req.getRequestURI()
        );
    }
}