package com.printNOW.owner.service;

import com.printNOW.owner.dto.PrintingServiceRequest;
import com.printNOW.owner.dto.PrintingServiceResponse;
import com.printNOW.owner.model.PrintingService;
import com.printNOW.owner.repository.PrintingServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PrintingServiceManager {
    private final PrintingServiceRepository serviceRepository;
    private final ShopService shopService;

    public PrintingServiceResponse create(
            PrintingServiceRequest request,
            String ownerId
    ) {
        shopService.getOwnedShop(request.getShopId(), ownerId);
        validateOptions(request.getPrintMode(), request.getSide());

        PrintingService service = new PrintingService();
        service.setShopId(request.getShopId());
        service.setPrintName(request.getPrintName().trim());
        service.setDescription(request.getDescription().trim());
        service.setPrice(request.getPrice());
        service.setPrintMode(request.getPrintMode());
        service.setSide(request.getSide());
        return toResponse(serviceRepository.save(service));
    }

    public List<PrintingServiceResponse> getForOwner(String shopId, String ownerId) {
        shopService.getOwnedShop(shopId, ownerId);
        return serviceRepository.findByShopIdOrderByCreatedAtDesc(shopId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<PrintingServiceResponse> getForCustomer(String shopId) {
        shopService.getActiveShop(shopId);
        return serviceRepository.findByShopIdOrderByCreatedAtDesc(shopId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public PrintingServiceResponse updatePrice(String serviceId, String ownerId, java.math.BigDecimal price) {
        PrintingService service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Printing service not found."));
        shopService.getOwnedShop(service.getShopId(), ownerId);
        service.setPrice(price);
        return toResponse(serviceRepository.save(service));
    }

    public PrintingService getActiveService(String serviceId, String shopId) {
        PrintingService service = serviceRepository.findById(serviceId)
                .filter(item -> item.getShopId().equals(shopId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Printing service not found."));
        shopService.getActiveShop(shopId);
        return service;
    }

    private void validateOptions(List<String> printModes, List<String> sides) {
        if (printModes.stream().anyMatch(mode ->
                !List.of("black-white", "color").contains(mode))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Print mode must be black-white or color.");
        }
        if (sides.stream().anyMatch(side -> !List.of("single", "double").contains(side))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Printing side must be single or double.");
        }
    }

    public PrintingServiceResponse toResponse(PrintingService service) {
        PrintingServiceResponse response = new PrintingServiceResponse();
        response.setId(service.getId());
        response.setShopId(service.getShopId());
        response.setPrintName(service.getPrintName());
        response.setDescription(service.getDescription());
        response.setPrice(service.getPrice());
        response.setPrintMode(service.getPrintMode());
        response.setSide(service.getSide());
        return response;
    }
}
