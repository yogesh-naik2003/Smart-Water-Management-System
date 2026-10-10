package com.watermanagement.dto;

import java.math.BigDecimal;

public record TariffPlanResponse(
    Long id,
    Long apartmentId,
    String name,
    BigDecimal ratePerKl,
    BigDecimal tier1LimitKl,
    BigDecimal tier2RatePerKl
) {}
