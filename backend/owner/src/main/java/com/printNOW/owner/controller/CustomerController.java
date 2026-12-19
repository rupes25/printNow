package com.printNOW.owner.controller;

import com.printNOW.owner.dto.PrintRequestCreate;
import com.printNOW.owner.dto.PrintRequestResponse;
import com.printNOW.owner.dto.ShopResponse;
import com.printNOW.owner.service.PrintRequestService;
import com.printNOW.owner.service.PrintingServiceManager;
import com.printNOW.owner.service.ShopService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class CustomerController {
    private final ShopService shopService;
    private final PrintingServiceManager printingServiceManager;
    private final PrintRequestService printRequestService;

    @GetMapping("/shops")
    public ResponseEntity<Map<String, Object>> getShops() {
        return ResponseEntity.ok(Map.of("shops", shopService.getAvailableShops()));
    }

    @GetMapping("/shop/{shopId}")
    public ResponseEntity<Map<String, ShopResponse>> getShop(@PathVariable String shopId) {
        return ResponseEntity.ok(Map.of("shop", shopService.getAvailableShop(shopId)));
    }

    @GetMapping("/shop/{shopId}/services")
    public ResponseEntity<Map<String, Object>> getServices(@PathVariable String shopId) {
        return ResponseEntity.ok(Map.of(
                "data", printingServiceManager.getForCustomer(shopId)
        ));
    }

    @PostMapping("/print-pages")
    public ResponseEntity<Map<String, Integer>> countPages(
            @RequestParam String shopId,
            @RequestParam String serviceId,
            @RequestPart List<MultipartFile> files
    ) {
        return ResponseEntity.ok(Map.of("pages", printRequestService.countPages(shopId, serviceId, files)));
    }

    @PostMapping("/print-request")
    public ResponseEntity<Map<String, Object>> createPrintRequest(
            @Valid @RequestPart PrintRequestCreate request,
            @RequestPart List<MultipartFile> files,
            Authentication authentication
    ) {
        PrintRequestResponse printRequest = printRequestService.create(request, files, authentication);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Print request submitted successfully.",
                "request", printRequest
        ));
    }

    @GetMapping("/print-requests")
    public ResponseEntity<Map<String, Object>> getPrintRequests(Authentication authentication) {
        return ResponseEntity.ok(Map.of(
                "requests", printRequestService.getForUser(authentication.getName())
        ));
    }
}
