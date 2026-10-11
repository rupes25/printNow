package com.printNOW.owner.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "shops")
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Shop {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String ShopId;

    // Nullable for existing shops during schema upgrade; new shops always get the JWT owner ID.
    @Column(nullable = true)
    private String ownerId;

    @Column(length = 1000)
    private String imageUrl;



    @NotBlank(message = "Shop Name is required.")
    @Size(min = 3,max = 30,message = "Shop Name should be between 3 to 30 characters only")
    private String shopName;

    @NotNull(message = "Status should be either active or closed.")
    @Enumerated(EnumType.STRING)
    private ShopStatus statusInfo;

    @NotNull(message = "Rating is required.")
    @Min(value = 0, message = "Rating cannot be less than 0.")
    @Max(value = 5, message = "Rating cannot be greater than 5.")
    private BigDecimal rating;

    @NotNull(message = "Review is required.")
    @Min(value = 0, message = "Rating cannot be less than 0.")
    @Max(value = 1000, message = "Rating cannot be greater than 1000.")
    private Integer review;

    @NotBlank(message = "Description is required.")
    @Size(min = 10,max = 1000,message = "Description should be between 10 to 1000 characters only")
    private String description;

    @CreationTimestamp
    private LocalDateTime createdAt;

}
