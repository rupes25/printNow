package com.printNOW.authentication_service.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginReq {
    private String email;

    private String usernameOrEmail;

    @NotBlank(message = "Password is required")
    private String password;
}
