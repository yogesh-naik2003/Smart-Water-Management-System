package com.watermanagement.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.LocalDate;

public record WaterUsageLogRequest(
    @NotNull(message = "Meter ID is required")
    Long meterId,
    @NotNull(message = "Reading date is required")
    LocalDate readingDate,
    @NotNull(message = "Meter reading is required")
    @PositiveOrZero(message = "Meter reading cannot be negative")
    BigDecimal meterReadingKl
) {}
