package com.watermanagement.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record WaterUsageLogResponse(
    Long id,
    Long meterId,
    LocalDate readingDate,
    BigDecimal meterReadingKl,
    String status
) {}
