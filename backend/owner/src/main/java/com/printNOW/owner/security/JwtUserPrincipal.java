package com.printNOW.owner.security;

import java.security.Principal;

public record JwtUserPrincipal(String id) implements Principal {
    @Override
    public String getName() {
        return id;
    }
}
