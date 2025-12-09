package com.example.Local_loop_backend.entity;

import com.example.Local_loop_backend.Enum.DeliveryStatus;
import com.example.Local_loop_backend.Enum.ReturnStatus;
import com.example.Local_loop_backend.Enum.TransactionStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "borrow_transactions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BorrowTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    private BorrowRequest borrowRequest;

    @ManyToOne
    private Item item;

    @ManyToOne
    private User borrower;

    @ManyToOne
    private User lender;

    @Enumerated(EnumType.STRING)
    private DeliveryStatus pickupStatus = DeliveryStatus.WAITING_FOR_PICKUP;

    @Enumerated(EnumType.STRING)
    private ReturnStatus returnStatus = ReturnStatus.WAITING_FOR_RETURN;

    @Enumerated(EnumType.STRING)
    private TransactionStatus finalStatus = TransactionStatus.IN_PROGRESS;

    private Double depositAmount;

    private LocalDateTime actualPickupTime;
    private LocalDateTime actualReturnTime;
}
