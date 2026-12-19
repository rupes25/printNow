package com.printNOW.owner.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.printNOW.owner.model.PrintRequest;
import com.printNOW.owner.model.PrintingService;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.io.IOException;
import java.net.URI;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@Slf4j
@Service
public class ImageService {

    private final Cloudinary cloudinary;

    public ImageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public String uploadImage(MultipartFile file, String ownerId) {
        validateFile(file, false, true);
        try {
            Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                    "resource_type", "image",
                    "public_id", "spring-boot-images/" + ownerId + "/" + UUID.randomUUID()
            ));
            String url = (String) result.get("secure_url");
            if (!isShopImage(url, ownerId)) throw new IOException("Invalid image response");
            return url;
        } catch (IOException | RuntimeException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Shop image upload failed.", exception);
        }
    }

    public boolean isShopImage(String url, String ownerId) {
        String prefix = "https://res.cloudinary.com/" + cloudinary.config.cloudName + "/image/upload/";
        return url != null && url.matches(Pattern.quote(prefix) + "(v[0-9]+/)?spring-boot-images/"
                + Pattern.quote(ownerId) + "/[a-f0-9-]+[.](jpg|jpeg|png)");
    }

    public int countPages(List<MultipartFile> files, PrintingService service) {
        if (files.isEmpty() || files.size() > 10 || files.stream().mapToLong(MultipartFile::getSize).sum() > 25 * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select 1–10 files, up to 25 MB in total.");
        }
        int pages = 0;
        for (MultipartFile file : files) {
            pages = Math.addExact(pages, validateFile(file, !Boolean.FALSE.equals(service.getPdf()),
                    !Boolean.FALSE.equals(service.getImage())));
        }
        return pages;
    }

    private int validateFile(MultipartFile file, boolean allowPdf, boolean allowImage) {
        String name = file.getOriginalFilename();
        if (file.isEmpty() || file.getSize() > 10 * 1024 * 1024 || name == null || name.length() > 255
                || name.contains("/") || name.contains("\\") || name.chars().anyMatch(Character::isISOControl)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a non-empty file up to 10 MB with a valid name.");
        }
        String lower = name.toLowerCase(Locale.ROOT);
        try {
            if (allowPdf && lower.endsWith(".pdf") && "application/pdf".equals(file.getContentType())) {
                try (var pdf = Loader.loadPDF(file.getBytes())) {
                    if (!pdf.isEncrypted()) {
                        int pages = 0;
                        for (var page : pdf.getPages()) {
                            if (page == null) throw new IOException("Invalid PDF page");
                            pages++;
                        }
                        if (pages > 0) return pages;
                    }
                }
            }
            boolean png = lower.endsWith(".png") && "image/png".equals(file.getContentType());
            boolean jpeg = lower.matches(".*[.]jpe?g") && "image/jpeg".equals(file.getContentType());
            if (allowImage && (png || jpeg)) {
                try (var input = file.getInputStream(); var stream = ImageIO.createImageInputStream(input)) {
                    var reader = ImageIO.getImageReadersByFormatName(png ? "png" : "jpeg").next();
                    try {
                        reader.setInput(stream);
                        if ((long) reader.getWidth(0) * reader.getHeight(0) <= 25000000 && reader.read(0) != null) {
                            return 1;
                        }
                    } finally {
                        reader.dispose();
                    }
                }
            }
        } catch (IOException | RuntimeException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot read this file. Check for damage or password protection.", exception);
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported file. Check the formats, encryption and image dimensions.");
    }

    public List<PrintRequest.FileInfo> uploadDocuments(List<MultipartFile> files) {
        List<PrintRequest.FileInfo> uploaded = new ArrayList<>();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_ROLLED_BACK) {
                    for (var file : uploaded) {
                        try {
                            cloudinary.uploader().destroy(file.getPublicId(),
                                    ObjectUtils.asMap("resource_type", "raw", "type", "authenticated"));
                        } catch (IOException | RuntimeException exception) {
                            log.warn("Document rollback failed for {}", file.getFileId());
                        }
                    }
                }
            }
        });
        for (MultipartFile file : files) {
            PrintRequest.FileInfo info = new PrintRequest.FileInfo();
            info.setName(file.getOriginalFilename());
            info.setSize(file.getSize());
            info.setType(file.getContentType());
            info.setFileId(UUID.randomUUID().toString());
            String extension = info.getName().substring(info.getName().lastIndexOf('.')).toLowerCase(Locale.ROOT);
            String publicId = "print-requests/" + info.getFileId() + extension;
            try {
                Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                        "resource_type", "raw", "type", "authenticated", "overwrite", false, "public_id", publicId
                ));
                if (!publicId.equals(result.get("public_id")) || !"authenticated".equals(result.get("type"))) {
                    throw new IOException("Invalid upload response");
                }
                info.setPublicId(publicId);
                uploaded.add(info);
            } catch (IOException | RuntimeException exception) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Document upload failed. Please retry.", exception);
            }
        }
        return uploaded;
    }

    public byte[] download(PrintRequest.FileInfo file) {
        try {
            String publicId = file.getPublicId();
            String format = publicId.substring(publicId.lastIndexOf('.') + 1);
            String url = cloudinary.privateDownload(publicId, format, ObjectUtils.asMap(
                    "resource_type", "raw", "type", "authenticated", "expires_at", Instant.now().getEpochSecond() + 60
            ));
            var connection = URI.create(url).toURL().openConnection();
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(20000);
            try (var stream = connection.getInputStream()) {
                byte[] bytes = stream.readNBytes((int) file.getSize() + 1);
                if (bytes.length != file.getSize()) throw new IOException("Incorrect document size");
                return bytes;
            }
        } catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Document download failed. Please retry.", exception);
        }
    }
}
