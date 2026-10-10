package com.watermanagement.dto;

import jakarta.validation.constraints.NotBlank;

public record ResidentRequest(
    @NotBlank(message = "Email is required")
    String email,
    @NotBlank(message = "Phone is required")
    String phone
) {}
