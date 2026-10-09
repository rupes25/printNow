package com.printNOW.owner.repository;

import com.printNOW.owner.model.PrintRequest;
import com.printNOW.owner.model.PrintRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PrintRequestRepository extends JpaRepository<PrintRequest, String> {
    List<PrintRequest> findByUserIdOrderByCreatedAtDesc(String userId);
    List<PrintRequest> findByOwnerIdAndStatusOrderByCreatedAtDesc(
            String ownerId,
            PrintRequestStatus status
    );
}
