package com.printNOW.owner.controller;

import com.printNOW.owner.dto.PrintRequestResponse;
import com.printNOW.owner.model.PrintRequestStatus;
import com.printNOW.owner.service.PrintRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/owner/requests")
@RequiredArgsConstructor
public class PrintRequestController {
    private final PrintRequestService printRequestService;

    @GetMapping("/pending")
    public ResponseEntity<Map<String, Object>> getPending(Authentication authentication) {
        return getByStatus(authentication, PrintRequestStatus.PENDING);
    }


    @GetMapping("/accepted")
    public ResponseEntity<Map<String, Object>> getAccepted(Authentication authentication) {
        return getByStatus(authentication, PrintRequestStatus.ACCEPTED);
    }

    @GetMapping("/completed")
    public ResponseEntity<Map<String, Object>> getCompleted(Authentication authentication) {
        return getByStatus(authentication, PrintRequestStatus.COMPLETED);
    }

    @PatchMapping("/{requestId}/accept")
    public ResponseEntity<Map<String, PrintRequestResponse>> accept(
            @PathVariable String requestId,
            Authentication authentication
    ) {
        return update(requestId, authentication.getName(), PrintRequestStatus.PENDING, PrintRequestStatus.ACCEPTED);
    }

    @PatchMapping("/{requestId}/complete")
    public ResponseEntity<Map<String, PrintRequestResponse>> complete(
            @PathVariable String requestId,
            Authentication authentication
    ) {
        return update(requestId, authentication.getName(), PrintRequestStatus.ACCEPTED, PrintRequestStatus.COMPLETED);
    }

    private ResponseEntity<Map<String, Object>> getByStatus(
            Authentication authentication,
            PrintRequestStatus status
    ) {
        return ResponseEntity.ok(Map.of(
                "requests", printRequestService.getForOwner(authentication.getName(), status)
        ));
    }

    private ResponseEntity<Map<String, PrintRequestResponse>> update(
            String requestId,
            String ownerId,
            PrintRequestStatus expectedStatus,
            PrintRequestStatus nextStatus
    ) {
        return ResponseEntity.ok(Map.of("request", printRequestService.updateStatus(
                requestId, ownerId, expectedStatus, nextStatus
        )));
    }
}
