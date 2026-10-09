package com.printNOW.owner.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class PrintRequestCreate {
    @NotBlank
    private String shopId;

    @NotBlank
    private String serviceId;

    @NotBlank
    private String documentName;

    @NotEmpty
    @Valid
    private List<FileInfo> files;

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
