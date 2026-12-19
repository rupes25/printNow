package com.printNOW.owner.controller;

import com.printNOW.owner.dto.ShopRequest;
import com.printNOW.owner.dto.ShopResponse;
import com.printNOW.owner.security.JwtUserPrincipal;
import com.printNOW.owner.service.ShopService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/owner")
@RequiredArgsConstructor
public class ShopController {
    private final ShopService shopService;

    @PostMapping("/shop/register")
    public ResponseEntity<Map<String, Object>> createShop(
            @Valid @RequestBody ShopRequest request,
            @AuthenticationPrincipal JwtUserPrincipal owner
    ) {
        ShopResponse shop = shopService.createShop(request, owner.id());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Shop registered successfully.",
                "shop", shop
        ));
    }

    @PutMapping("/shop/{shopId}")
    public ResponseEntity<Map<String, ShopResponse>> updateShop(
            @PathVariable String shopId,
            @Valid @RequestBody ShopRequest request,
            @AuthenticationPrincipal JwtUserPrincipal owner
    ) {
        return ResponseEntity.ok(Map.of("shop", shopService.updateShop(shopId, request, owner.id())));
    }

    @GetMapping("/shop/getshop")
    public ResponseEntity<Map<String, Object>> getOwnerShops(
            @AuthenticationPrincipal JwtUserPrincipal owner
    ) {
        return ResponseEntity.ok(Map.of("shops", shopService.getOwnerShops(owner.id())));
    }
}
