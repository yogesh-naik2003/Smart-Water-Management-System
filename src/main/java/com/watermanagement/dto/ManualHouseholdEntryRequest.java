package com.watermanagement.dto;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ManualHouseholdEntryRequest(
    String apartmentName,
    @NotBlank(message = "House / Flat number is required")
    String houseNumber,
    LocalDate readingDate,
    BigDecimal readingKl,
    String residentName,
    String residentEmail,
    String meterNumber
) {}
