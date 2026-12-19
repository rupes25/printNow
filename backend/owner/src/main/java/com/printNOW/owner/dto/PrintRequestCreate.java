package com.printNOW.owner.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class PrintRequestCreate {
    @NotBlank
    private String shopId;

    @NotBlank
    private String serviceId;

    @NotBlank
    @Size(max = 255)
    private String documentName;

    @NotNull
    private UUID submissionId;

    @NotNull
    private BigDecimal price;

    @NotNull
    @Valid
    private PrintSettings printSettings;

    @Data
    public static class FileInfo {
        @NotBlank
        private String name;
        @Min(0)
        private long size;
        @NotBlank
        private String type;
        private String fileId;
    }

    @Data
    public static class PrintSettings {
        @Min(1)
        private int pages;
        @Min(1)
        private int copies;
        @NotBlank
        private String printMode;
        @NotBlank
        private String side;
    }
}
