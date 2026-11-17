package com.watermanagement.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.LocalDate;

public record UpdateUsageLogRequest(
        @NotNull @PositiveOrZero BigDecimal readingKl,
        LocalDate readingDate
) {}
