package com.watermanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;

public record BulkWaterPurchaseRequest(
    @NotNull(message = "Purchase date is required")
    LocalDate purchaseDate,
    @NotNull(message = "Volume is required")
    @Positive(message = "Volume must be positive")
    BigDecimal volumeKl,
    @NotNull(message = "Total cost is required")
    @Positive(message = "Total cost must be positive")
    BigDecimal totalCost,
    @NotBlank(message = "Source type is required")
    String sourceType
) {}
