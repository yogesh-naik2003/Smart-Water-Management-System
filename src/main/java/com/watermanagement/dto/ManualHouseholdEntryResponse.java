package com.watermanagement.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ManualHouseholdEntryResponse(
    Long householdId,
    Long apartmentId,
    String apartmentName,
    String houseNumber,
    String meterNumber,
    BigDecimal readingKl,
    LocalDate readingDate,
    String message
) {}
