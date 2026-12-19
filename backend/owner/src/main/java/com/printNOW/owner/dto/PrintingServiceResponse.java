package com.printNOW.owner.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PrintingServiceResponse {
    @JsonProperty("_id")
    private String id;
    private String shopId;
    private String printName;
    private String description;
    private BigDecimal price;

    private Boolean available = true;
    private Boolean pdf = true;
    private Boolean image = true;
    private List<String> printMode;
    private List<String> side;
}
