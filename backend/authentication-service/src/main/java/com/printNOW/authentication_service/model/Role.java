package com.printNOW.authentication_service.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Role {
    User,
    Owner;

    @JsonCreator
    public static Role fromValue(String value) {
        for (Role role : values()) {
            if (role.name().equalsIgnoreCase(value)) {
                return role;
            }
        }
        throw new IllegalArgumentException("Role must be user or owner.");
    }

    @JsonValue
    public String toValue() {
        return name().toLowerCase();
    }
}
