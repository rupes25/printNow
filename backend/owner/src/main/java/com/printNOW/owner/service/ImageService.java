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

    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;
    private static final long MAX_TOTAL_SIZE = 25L * 1024 * 1024;
    private static final long MAX_IMAGE_PIXELS = 12_000_000L;

    private final Cloudinary cloudinary;

    public ImageService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    // Upload shop image
    public String uploadImage(MultipartFile file, String ownerId) {

        validateFile(file, false, true);

        try {
            Map<?, ?> result = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "resource_type", "image",
                            "public_id", "spring-boot-images/"
                                    + ownerId + "/" + UUID.randomUUID()
                    )
            );

            String url = (String) result.get("secure_url");

            if (!isShopImage(url, ownerId)) {
                throw new IOException("Invalid image response");
            }

            return url;

        } catch (IOException | RuntimeException exception) {

            log.error("Shop image upload failed", exception);

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Shop image upload failed.",
                    exception
            );
        }
    }

    // Verify shop image URL
    public boolean isShopImage(String url, String ownerId) {

        String prefix = "https://res.cloudinary.com/"
                + cloudinary.config.cloudName
                + "/image/upload/";

        return url != null && url.matches(
                Pattern.quote(prefix)
                        + "(v[0-9]+/)?spring-boot-images/"
                        + Pattern.quote(ownerId)
                        + "/[a-f0-9-]+[.](jpg|jpeg|png)"
        );
    }

    // Count total pages
    public int countPages(
            List<MultipartFile> files,
            PrintingService service
    ) {

        if (files.isEmpty()
                || files.size() > 10
                || files.stream()
                .mapToLong(MultipartFile::getSize)
                .sum() > MAX_TOTAL_SIZE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Select 1–10 files, up to 25 MB in total."
            );
        }

        int pages = 0;

        for (MultipartFile file : files) {

            pages = Math.addExact(
                    pages,
                    validateFile(
                            file,
                            !Boolean.FALSE.equals(service.getPdf()),
                            !Boolean.FALSE.equals(service.getImage())
                    )
            );
        }

        return pages;
    }

    // Validate PDF and image files
    private int validateFile(
            MultipartFile file,
            boolean allowPdf,
            boolean allowImage
    ) {

        String name = file.getOriginalFilename();

        if (file.isEmpty()
                || file.getSize() > MAX_FILE_SIZE
                || name == null
                || name.length() > 255
                || name.contains("/")
                || name.contains("\\")
                || name.chars().anyMatch(Character::isISOControl)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Choose a non-empty file up to 10 MB with a valid name."
            );
        }

        String lower = name.toLowerCase(Locale.ROOT);

        try {

            // PDF validation
            if (allowPdf
                    && lower.endsWith(".pdf")
                    && "application/pdf".equals(file.getContentType())) {

                try (var pdf = Loader.loadPDF(file.getBytes())) {

                    if (!pdf.isEncrypted()) {

                        int pages = 0;

                        for (var page : pdf.getPages()) {

                            if (page == null) {
                                throw new IOException("Invalid PDF page");
                            }

                            pages++;
                        }

                        if (pages > 0) {
                            return pages;
                        }
                    }
                }
            }

            // Image format validation
            boolean png = lower.endsWith(".png")
                    && "image/png".equals(file.getContentType());

            boolean jpeg = lower.matches(".*[.]jpe?g")
                    && "image/jpeg".equals(file.getContentType());

            // Memory-efficient image validation
            if (allowImage && (png || jpeg)) {

                try (var input = file.getInputStream();
                     var stream = ImageIO.createImageInputStream(input)) {

                    if (stream == null) {
                        throw new IOException("Invalid image stream");
                    }

                    var readers = ImageIO.getImageReaders(stream);

                    if (!readers.hasNext()) {
                        throw new IOException("Invalid image format");
                    }

                    var reader = readers.next();

                    try {

                        reader.setInput(stream, true, true);

                        String format = reader.getFormatName();

                        boolean validFormat = png
                                ? "png".equalsIgnoreCase(format)
                                : "jpeg".equalsIgnoreCase(format);

                        int width = reader.getWidth(0);
                        int height = reader.getHeight(0);

                        long pixels = (long) width * height;

                        if (validFormat
                                && width > 0
                                && height > 0
                                && pixels <= MAX_IMAGE_PIXELS) {

                            return 1;
                        }

                    } finally {
                        reader.dispose();
                    }
                }
            }

        } catch (IOException | RuntimeException exception) {

            log.warn("File validation failed", exception);

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot read this file. Check for damage or password protection.",
                    exception
            );
        }

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Unsupported file. Check the formats, encryption and image dimensions."
        );
    }

    // Upload private print documents
    public List<PrintRequest.FileInfo> uploadDocuments(
            List<MultipartFile> files
    ) {

        List<PrintRequest.FileInfo> uploaded = new ArrayList<>();

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {

                    @Override
                    public void afterCompletion(int status) {

                        if (status == STATUS_ROLLED_BACK) {

                            for (var file : uploaded) {

                                try {

                                    cloudinary.uploader().destroy(
                                            file.getPublicId(),
                                            ObjectUtils.asMap(
                                                    "resource_type", "raw",
                                                    "type", "authenticated"
                                            )
                                    );

                                } catch (IOException | RuntimeException exception) {

                                    log.warn(
                                            "Document rollback failed for {}",
                                            file.getFileId()
                                    );
                                }
                            }
                        }
                    }
                }
        );

        for (MultipartFile file : files) {

            PrintRequest.FileInfo info = new PrintRequest.FileInfo();

            info.setName(file.getOriginalFilename());
            info.setSize(file.getSize());
            info.setType(file.getContentType());
            info.setFileId(UUID.randomUUID().toString());

            String extension = info.getName()
                    .substring(info.getName().lastIndexOf('.'))
                    .toLowerCase(Locale.ROOT);

            String publicId = "print-requests/"
                    + info.getFileId()
                    + extension;

            try {

                Map<?, ?> result = cloudinary.uploader().upload(
                        file.getBytes(),
                        ObjectUtils.asMap(
                                "resource_type", "raw",
                                "type", "authenticated",
                                "overwrite", false,
                                "public_id", publicId
                        )
                );

                if (!publicId.equals(result.get("public_id"))
                        || !"authenticated".equals(result.get("type"))) {

                    throw new IOException("Invalid upload response");
                }

                info.setPublicId(publicId);
                uploaded.add(info);

            } catch (IOException | RuntimeException exception) {

                log.error("Document upload failed", exception);

                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Document upload failed. Please retry.",
                        exception
                );
            }
        }

        return uploaded;
    }

    // Download private print documents
    public byte[] download(PrintRequest.FileInfo file) {

        try {

            String publicId = file.getPublicId();

            String format = publicId.substring(
                    publicId.lastIndexOf('.') + 1
            );

            String url = cloudinary.privateDownload(
                    publicId,
                    format,
                    ObjectUtils.asMap(
                            "resource_type", "raw",
                            "type", "authenticated",
                            "expires_at",
                            Instant.now().getEpochSecond() + 60
                    )
            );

            var connection = URI.create(url)
                    .toURL()
                    .openConnection();

            connection.setConnectTimeout(5000);
            connection.setReadTimeout(20000);

            try (var stream = connection.getInputStream()) {

                byte[] bytes = stream.readNBytes(
                        (int) file.getSize() + 1
                );

                if (bytes.length != file.getSize()) {
                    throw new IOException("Incorrect document size");
                }

                return bytes;
            }

        } catch (Exception exception) {

            log.error("Document download failed", exception);

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Document download failed. Please retry.",
                    exception
            );
        }
    }
}