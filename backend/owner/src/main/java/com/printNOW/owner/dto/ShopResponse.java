package com.printNOW.owner.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ShopResponse {
    @JsonProperty("_id")
    private String id;
    private String name;
    private String description;
    private BigDecimal rating;
    private Integer review;
    private String status;
    private String image;
}
