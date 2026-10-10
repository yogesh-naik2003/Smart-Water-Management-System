package com.watermanagement.auth;

public record LoginResponse(
    String token,
    Long id,
    String fullName,
    String email,
    String role
) {}
