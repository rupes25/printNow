package com.printNOW.authentication_service.dto;

import com.printNOW.authentication_service.model.Role;
import lombok.Data;

@Data
public class RegisterRes {
    private String message;
    private AuthUser user;

    @Data
    public static class AuthUser {
        private String id;
        private String name;
        private String phoneNo;
        private String username;
        private String email;
        private Role role;
    }
}
