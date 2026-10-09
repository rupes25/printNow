package com.printNOW.authentication_service.controller;

import com.printNOW.authentication_service.dto.LoginReq;
import com.printNOW.authentication_service.dto.RegisterReq;
import com.printNOW.authentication_service.dto.RegisterRes;
import com.printNOW.authentication_service.service.UserService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @PostMapping("/register")
    public ResponseEntity<RegisterRes>register(@RequestBody @Valid RegisterReq req, HttpServletResponse response){
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.register(req,response));
    }

    @PostMapping("/login")
    public ResponseEntity<RegisterRes>login(@RequestBody @Valid LoginReq req, HttpServletResponse response){
        return ResponseEntity.ok(userService.login(req,response));
    }

    @PostMapping("/logout")
    public ResponseEntity<String>logout(HttpServletResponse response){
        userService.logout(response);
        return ResponseEntity.ok("Logout successfully.");
    }

    @GetMapping("/login/profile")
    public ResponseEntity<RegisterRes> getProfile(Authentication authentication) {
        return ResponseEntity.ok(userService.getProfile(authentication));
    }

}
