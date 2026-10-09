
package com.watermanagement.auth;

public record RegisterResponse(
    Long id,
    String fullName,
    String email,
    String role
) {}
