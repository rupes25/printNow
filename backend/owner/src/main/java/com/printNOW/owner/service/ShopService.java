package com.printNOW.owner.service;

import com.printNOW.owner.model.Shop;
import com.printNOW.owner.model.ShopStatus;
import com.printNOW.owner.repository.ShopRepository;
import com.printNOW.owner.dto.ShopRequest;
import com.printNOW.owner.dto.ShopResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ShopService {
    private final ShopRepository shopRepository;
    private final ImageService imageService;

    public ShopResponse createShop(ShopRequest request, String ownerId) {
        if (ownerId == null || ownerId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "A valid owner login is required.");
        }

        Shop shop = new Shop();
        shop.setOwnerId(ownerId);
        return saveShop(shop, request);
    }

    public ShopResponse updateShop(String shopId, ShopRequest request, String ownerId) {
        return saveShop(getOwnedShop(shopId, ownerId), request);
    }

    private ShopResponse saveShop(Shop shop, ShopRequest request) {
        if (!request.getImageUrl().equals(shop.getImageUrl()) && !imageService.isShopImage(request.getImageUrl(), shop.getOwnerId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload a shop image first.");
        }
        if (request.getName().trim().length() < 3 || request.getDescription().trim().length() < 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid shop name and description.");
        }
        shop.setShopName(request.getName().trim());
        shop.setImageUrl(request.getImageUrl());
        shop.setDescription(request.getDescription().trim());
        shop.setRating(request.getRating());
        shop.setReview(request.getReview());
        shop.setStatusInfo(parseStatus(request.getStatus()));
        return toResponse(shopRepository.save(shop));
    }

    public List<ShopResponse> getOwnerShops(String ownerId) {
        return shopRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ShopResponse> getAvailableShops() {
        return shopRepository.findByStatusInfoOrderByCreatedAtDesc(ShopStatus.ACTIVE)
                .stream()
                .filter(shop -> shop.getOwnerId() != null && !shop.getOwnerId().isBlank())
                .map(this::toResponse)
                .toList();
    }

    public ShopResponse getAvailableShop(String shopId) {
        return toResponse(getActiveShop(shopId));
    }

    public Shop getOwnedShop(String shopId, String ownerId) {
        Shop shop = shopRepository.findById(shopId)
                .filter(item -> ownerId.equals(item.getOwnerId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop not found."));
        return shop;
    }


    public Shop getActiveShop(String shopId) {
        return shopRepository.findById(shopId)
                .filter(item -> item.getStatusInfo() == ShopStatus.ACTIVE
                        && item.getOwnerId() != null && !item.getOwnerId().isBlank())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop not found."));
    }

    public ShopResponse toResponse(Shop shop) {
        ShopResponse response = new ShopResponse();
        response.setId(shop.getShopId());
        response.setImage(shop.getImageUrl());
        response.setName(shop.getShopName());
        response.setDescription(shop.getDescription());
        response.setRating(shop.getRating());
        response.setReview(shop.getReview());
        response.setStatus(shop.getStatusInfo().name().toLowerCase());
        return response;
    }

    private ShopStatus parseStatus(String status) {
        try {
            return ShopStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Shop status must be active or closed.");
        }
    }
}
