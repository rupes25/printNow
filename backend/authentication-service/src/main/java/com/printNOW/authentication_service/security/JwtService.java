package com.printNOW.authentication_service.security;

import com.printNOW.authentication_service.model.Users;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey secretKey;

    public JwtService(@Value("${JWT_SECRET}") String secret) {
        this.secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generateToken(Users users) {

        long expiration = 1000 * 60 * 60; // 1 hour

        return Jwts.builder()
                .subject(users.getId())
                .claim("email", users.getEmail())
                .claim("name", users.getName())
                .claim("username", users.getUsername())
                .claim("role", users.getRole().name().toUpperCase())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(secretKey)
                .compact();
    }
}