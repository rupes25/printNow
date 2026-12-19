package com.printNOW.owner.service;

import com.printNOW.owner.dto.PrintRequestCreate;
import com.printNOW.owner.dto.PrintRequestResponse;
import com.printNOW.owner.model.PrintRequest;
import com.printNOW.owner.model.PrintRequestStatus;
import com.printNOW.owner.model.PrintingService;
import com.printNOW.owner.model.Shop;
import com.printNOW.owner.repository.PrintRequestRepository;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PrintRequestService {
    private final PrintRequestRepository requestRepository;
    private final ShopService shopService;
    private final PrintingServiceManager printingServiceManager;
    private final ImageService imageService;

    public int countPages(String shopId, String serviceId, List<MultipartFile> files) {
        shopService.getActiveShop(shopId);
        return imageService.countPages(files, printingServiceManager.getActiveService(serviceId, shopId));
    }

    public PrintRequestResponse create(PrintRequestCreate request, List<MultipartFile> files, Authentication authentication) {
        if (requestRepository.existsBySubmissionId(request.getSubmissionId().toString())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Already submitted. Check your request history.");
        }
        Shop shop = shopService.getActiveShop(request.getShopId());
        PrintingService service = printingServiceManager.getActiveService(
                request.getServiceId(), request.getShopId()
        );
        PrintRequestCreate.PrintSettings settings = request.getPrintSettings();
        if (!service.getPrintMode().contains(settings.getPrintMode())
                || !service.getSide().contains(settings.getSide())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Selected print settings are not available for this service."
            );
        }

        int pages = imageService.countPages(files, service);
        if (pages != settings.getPages() || service.getPrice().compareTo(request.getPrice()) != 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Pages or pricing changed. Select the service again.");
        }
        BigDecimal total = service.getPrice().multiply(BigDecimal.valueOf(pages))
                .multiply(BigDecimal.valueOf(settings.getCopies()));
        if (total.compareTo(new BigDecimal("99999999.99")) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The total exceeds the order limit.");
        }

        Claims claims = authentication.getDetails() instanceof Claims tokenClaims
                ? tokenClaims
                : null;
        PrintRequest printRequest = new PrintRequest();
        printRequest.setSubmissionId(request.getSubmissionId().toString());
        printRequest.setServiceName(service.getPrintName());
        printRequest.setUserId(authentication.getName());
        String name = claims == null ? null : claims.get("name", String.class);
        String username = claims == null ? null : claims.get("username", String.class);
        printRequest.setUserName(name == null ? "User" : name);
        printRequest.setUserLogin(username == null ? "User" : username);
        printRequest.setOwnerId(shop.getOwnerId());
        printRequest.setShopId(shop.getShopId());
        printRequest.setShopName(shop.getShopName());
        printRequest.setServiceId(service.getId());
        printRequest.setDocumentName(request.getDocumentName().trim());
        printRequest.setPages(settings.getPages());
        printRequest.setCopies(settings.getCopies());
        printRequest.setPrintMode(settings.getPrintMode());
        printRequest.setSide(settings.getSide());
        printRequest.setTotalPrice(total);
        requestRepository.saveAndFlush(printRequest);
        printRequest.getFiles().addAll(imageService.uploadDocuments(files));
        return toResponse(printRequest);
    }

    public List<PrintRequestResponse> getForUser(String userId) {
        return requestRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<PrintRequestResponse> getForOwner(String ownerId, PrintRequestStatus status) {
        return requestRepository.findByOwnerIdAndStatusOrderByCreatedAtDesc(ownerId, status)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public PrintRequest.FileInfo getOwnerFile(String requestId, String fileId, String ownerId) {
        return requestRepository.findById(requestId)
                .filter(request -> ownerId.equals(request.getOwnerId()))
                .stream().flatMap(request -> request.getFiles().stream())
                .filter(file -> fileId.equals(file.getFileId()) && file.getPublicId() != null)
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Document not found."));
    }

    public PrintRequestResponse updateStatus(
            String requestId,
            String ownerId,
            PrintRequestStatus expectedStatus,
            PrintRequestStatus nextStatus
    ) {
        PrintRequest request = requestRepository.findByIdAndOwnerId(requestId, ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Print request not found."));
        if (request.getStatus() != expectedStatus) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This print request has already been updated."
            );
        }
        request.setStatus(nextStatus);
        return toResponse(requestRepository.save(request));
    }

    private PrintRequestResponse toResponse(PrintRequest request) {
        PrintRequestResponse response = new PrintRequestResponse();
        response.setId(request.getId());
        response.setServiceName(request.getServiceName());
        response.setDocumentName(request.getDocumentName());
        response.setStatus(request.getStatus().name());
        response.setTotalPrice(request.getTotalPrice());
        response.setPages(request.getPages());
        response.setCopies(request.getCopies());
        response.setPrintMode(request.getPrintMode());
        response.setSide(request.getSide());
        response.setCreatedAt(request.getCreatedAt());

        PrintRequestResponse.ShopSummary shop = new PrintRequestResponse.ShopSummary();
        shop.setName(request.getShopName());
        response.setShop(shop);

        PrintRequestResponse.UserSummary user = new PrintRequestResponse.UserSummary();
        user.setName(request.getUserName());
        user.setUsername(request.getUserLogin());
        response.setUser(user);

        response.setFiles(request.getFiles().stream().map(file -> {
            PrintRequestCreate.FileInfo info = new PrintRequestCreate.FileInfo();
            info.setFileId(file.getFileId());
            info.setName(file.getName());
            info.setSize(file.getSize());
            info.setType(file.getType());
            return info;
        }).toList());
        return response;
    }
}
