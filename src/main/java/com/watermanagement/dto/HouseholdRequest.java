package com.watermanagement.dto;

import jakarta.validation.constraints.NotBlank;

public record HouseholdRequest(
    @NotBlank(message = "House number is required")
    String houseNumber
) {}
