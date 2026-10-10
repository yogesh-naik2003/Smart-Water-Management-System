package com.watermanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record TariffPlanRequest(
    @NotBlank(message = "Name is required")
    String name,

    @NotNull(message = "Rate per KL is required")
    @PositiveOrZero(message = "Rate per KL must be positive or zero")
    BigDecimal ratePerKl,

    @PositiveOrZero(message = "Tier 1 limit must be positive or zero")
    BigDecimal tier1LimitKl,

    @PositiveOrZero(message = "Tier 2 rate per KL must be positive or zero")
    BigDecimal tier2RatePerKl
) {}
