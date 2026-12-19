package com.printNOW.owner.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "printing_services")
@Data
@NoArgsConstructor
public class PrintingService {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @NotBlank
    @Column(nullable = false)
    private String shopId;

    @NotBlank
    @Column(nullable = false, length = 60)
    private String printName;

    @NotBlank
    @Column(nullable = false, length = 200)
    private String description;

    @DecimalMin("0.0")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    private Boolean available = true;
    private Boolean pdf = true;
    private Boolean image = true;

    @ElementCollection
    @CollectionTable(name = "printing_service_modes", joinColumns = @JoinColumn(name = "service_id"))
    @Column(name = "print_mode", nullable = false)
    @OrderColumn(name = "mode_order")
    private List<String> printMode = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "printing_service_sides", joinColumns = @JoinColumn(name = "service_id"))
    @Column(name = "print_side", nullable = false)
    @OrderColumn(name = "side_order")
    private List<String> side = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;
}
