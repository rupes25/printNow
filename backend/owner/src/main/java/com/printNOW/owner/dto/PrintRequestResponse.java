package com.printNOW.owner.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PrintRequestResponse {
    @JsonProperty("_id")
    private String id;
    private String documentName;
    private String serviceName;
    private String status;
    private BigDecimal totalPrice;
    private ShopSummary shop;
    private UserSummary user;
    private Integer pages;
    private Integer copies;
    private String printMode;
    private String side;
    private List<PrintRequestCreate.FileInfo> files;
    private LocalDateTime createdAt;

    @Data
    public static class ShopSummary {
        private String name;
    }

    @Data
    public static class UserSummary {
        private String name;
        private String username;
    }
}
