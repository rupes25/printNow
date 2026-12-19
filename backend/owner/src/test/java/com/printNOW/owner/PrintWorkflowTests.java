package com.printNOW.owner;

import com.printNOW.owner.model.PrintingService;
import com.printNOW.owner.security.JwtAuthenticationFilter;
import com.printNOW.owner.service.ImageService;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class PrintWorkflowTests {
    @Test
    void rejectsExpiredSession() throws Exception {
        String secret = UUID.randomUUID().toString();
        String token = Jwts.builder().subject("customer").claim("role", "USER")
                .expiration(new Date(System.currentTimeMillis() - 60000))
                .signWith(Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8))).compact();
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setCookies(new Cookie("token", token));
        MockHttpServletResponse response = new MockHttpServletResponse();

        new JwtAuthenticationFilter(secret).doFilter(request, response, (req, res) -> fail("Expired session accepted"));

        assertEquals(401, response.getStatus());
    }

    @Test
    void countsActualPagesAndEnforcesServiceFormats() throws Exception {
        ImageService images = new ImageService(null);
        PrintingService service = new PrintingService();
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (PDDocument pdf = new PDDocument()) {
            pdf.addPage(new PDPage());
            pdf.addPage(new PDPage());
            pdf.save(bytes);
        }
        var file = new MockMultipartFile("files", "test.pdf", "application/pdf", bytes.toByteArray());
        assertEquals(4, images.countPages(List.of(file, file), service));
        service.setPdf(false);
        assertThrows(ResponseStatusException.class, () -> images.countPages(List.of(file), service));
    }

    @Test
    void countsJpegAsOnePage() throws Exception {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(32, 32, BufferedImage.TYPE_INT_RGB), "jpg", bytes);
        var file = new MockMultipartFile("files", "photo.jpg", "image/jpeg", bytes.toByteArray());
        assertEquals(1, new ImageService(null).countPages(List.of(file), new PrintingService()));
    }

    @Test
    void rejectsRenamedAndEmptyFiles() {
        ImageService images = new ImageService(null);
        var fake = new MockMultipartFile("files", "test.png", "image/png", new byte[]{1, 2});
        var empty = new MockMultipartFile("files", "test.pdf", "application/pdf", new byte[0]);
        for (var file : List.of(fake, empty)) {
            assertThrows(ResponseStatusException.class, () -> images.countPages(List.of(file), new PrintingService()));
        }
    }
}
