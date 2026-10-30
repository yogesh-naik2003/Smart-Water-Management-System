package com.watermanagement.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record WaterUsageLogDetailResponse(
    Long id,
    LocalDate readingDate,
    String household,
    String apartment,
    String meterNumber,
    BigDecimal readingKl,
    String status,
    String tagColor
) {}
