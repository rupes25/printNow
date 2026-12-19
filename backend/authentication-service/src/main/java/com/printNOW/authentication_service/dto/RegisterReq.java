package com.printNOW.authentication_service.dto;

import com.printNOW.authentication_service.model.Role;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegisterReq {
    @NotBlank(message = "Email is required")
    @Size(max = 255)
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Name is required.")
    @Size(min = 3, max = 30,message = "Name must be between 3 and 30 characters.")
    private String name;

    @NotBlank(message = "Phone No is required.")
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone number must contain exactly 10 digits.")
    private String phoneNo;


    @NotBlank(message = "Username is required")
    @Pattern(regexp = "^[a-zA-Z0-9_]{3,15}$", message = "Username must be 3-15 characters long and can only contain letters, numbers, and underscores")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters long")
    private String password;

    @NotNull(message = "Role is required")
    private Role role;
}