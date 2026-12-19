package com.printNOW.owner.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PrintingServiceRequest {
    @NotBlank
    private String shopId;

    @NotBlank
    @Size(max = 60)
    private String printName;

    @NotBlank
    @Size(max = 200)
    private String description;

    @NotNull
    @DecimalMin("0.0")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal price;

    private Boolean available = true;
    private Boolean pdf = true;
    private Boolean image = true;

    @NotEmpty
    private List<@NotBlank String> printMode;

    @NotEmpty
    private List<@NotBlank String> side;
}
