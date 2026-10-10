package com.watermanagement.dto;

import java.time.LocalDate;

public record WaterMeterResponse(
    Long id,
    Long householdId,
    String meterNumber,
    String meterType,
    String unitOfMeasure,
    LocalDate installationDate,
    boolean active
) {}
