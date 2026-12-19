package com.printNOW.owner.repository;

import com.printNOW.owner.model.PrintRequest;
import com.printNOW.owner.model.PrintRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface PrintRequestRepository extends JpaRepository<PrintRequest, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<PrintRequest> findByIdAndOwnerId(String id, String ownerId);
    boolean existsBySubmissionId(String submissionId);
    List<PrintRequest> findByUserIdOrderByCreatedAtDesc(String userId);
    List<PrintRequest> findByOwnerIdAndStatusOrderByCreatedAtDesc(
            String ownerId,
            PrintRequestStatus status
    );
}
