package com.watermanagement.dto;

import jakarta.validation.constraints.NotBlank;

public record ApartmentRequest(
    @NotBlank(message = "Name is required")
    String name,
    @NotBlank(message = "Address is required")
    String address
) {}
