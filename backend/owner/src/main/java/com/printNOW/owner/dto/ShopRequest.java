package com.printNOW.owner.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ShopRequest {
    @NotBlank
    @Size(min = 3, max = 30)
    private String name;

    @NotBlank
    @Size(max = 1000)
    private String imageUrl;

    @NotBlank
    @Size(min = 10, max = 1000)
    private String description;

    @NotNull
    @DecimalMin("0.0")
    @DecimalMax("5.0")
    @Digits(integer = 1, fraction = 2)
    private BigDecimal rating;

    @NotNull
    @DecimalMin("0")
    @DecimalMax("1000")
    private Integer review;

    @NotBlank
    private String status;
}
