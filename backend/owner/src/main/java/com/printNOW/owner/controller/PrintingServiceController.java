package com.printNOW.owner.controller;

import com.printNOW.owner.dto.PriceRequest;
import com.printNOW.owner.dto.PrintingServiceRequest;
import com.printNOW.owner.dto.PrintingServiceResponse;
import com.printNOW.owner.service.PrintingServiceManager;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/owner/shop")
@RequiredArgsConstructor
public class PrintingServiceController {
    private final PrintingServiceManager serviceManager;

    @PostMapping("/service")
    public ResponseEntity<Map<String, Object>> create(
            @Valid @RequestBody PrintingServiceRequest request,
            Authentication authentication
    ) {
        PrintingServiceResponse service = serviceManager.create(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Printing service created successfully.",
                "data", service
        ));
    }

    @GetMapping("/{shopId}/services")
    public ResponseEntity<Map<String, Object>> getOwnerServices(
            @PathVariable String shopId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(Map.of(
                "data", serviceManager.getForOwner(shopId, authentication.getName())
        ));
    }

    @GetMapping("/service/{serviceId}")
    public ResponseEntity<Map<String, PrintingServiceResponse>> getService(
            @PathVariable String serviceId, Authentication authentication
    ) {
        return ResponseEntity.ok(Map.of("data", serviceManager.getService(serviceId, authentication.getName())));
    }

    @PutMapping("/service/{serviceId}")
    public ResponseEntity<Map<String, PrintingServiceResponse>> update(
            @PathVariable String serviceId,
            @Valid @RequestBody PrintingServiceRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(Map.of("data", serviceManager.update(serviceId, authentication.getName(), request)));
    }

    @PutMapping("/service/{serviceId}/price")
    public ResponseEntity<Map<String, Object>> updatePrice(
            @PathVariable String serviceId,
            @Valid @RequestBody PriceRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(Map.of(
                "data", serviceManager.updatePrice(serviceId, authentication.getName(), request.getPrice())
        ));
    }
}
