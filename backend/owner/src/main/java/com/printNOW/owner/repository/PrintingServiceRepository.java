package com.printNOW.owner.repository;

import com.printNOW.owner.model.PrintingService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PrintingServiceRepository extends JpaRepository<PrintingService, String> {
    List<PrintingService> findByShopIdOrderByCreatedAtDesc(String shopId);
}
