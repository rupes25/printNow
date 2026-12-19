package com.printNOW.owner.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "print_requests", uniqueConstraints = @UniqueConstraint(
        name = "print_requests_submission_id_key", columnNames = "submission_id"
))
@Data
@NoArgsConstructor
public class PrintRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private String userName;

    @Column(nullable = false)
    private String userLogin;

    @Column(nullable = false)
    private String ownerId;

    @Column(nullable = false)
    private String shopId;

    @Column(nullable = false)
    private String shopName;

    @Column(nullable = false)
    private String serviceId;

    @Column(nullable = false)
    private String documentName;

    private String serviceName;

    @Column(name = "submission_id", updatable = false)
    private String submissionId;

    @Column(nullable = false)
    private Integer pages;

    @Column(nullable = false)
    private Integer copies;

    @Column(nullable = false)
    private String printMode;

    @Column(nullable = false)
    private String side;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PrintRequestStatus status = PrintRequestStatus.PENDING;

    @ElementCollection
    @CollectionTable(name = "print_request_files", joinColumns = @JoinColumn(name = "request_id"))
    private List<FileInfo> files = new ArrayList<>();

    @CreationTimestamp
    private LocalDateTime createdAt;

    @Embeddable
    @Data
    @NoArgsConstructor
    public static class FileInfo {
        @Column(nullable = false)
        private String name;
        @Column(nullable = false)
        private long size;
        @Column(nullable = false)
        private String type;

        private String fileId;
        private String publicId;
    }
}
