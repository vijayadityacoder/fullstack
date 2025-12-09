package com.example.Local_loop_backend.entity;

import com.example.Local_loop_backend.Enum.RequestStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.transaction.TransactionStatus;

import java.time.LocalDateTime;

@Entity
@Table(name = "borrow_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BorrowRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Item item;

    @ManyToOne
    private User requester;

    @ManyToOne
    private User lender;

    private LocalDateTime requestDate = LocalDateTime.now();

    private LocalDateTime borrowFrom;
    private LocalDateTime borrowTo;

    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.PENDING;
}

