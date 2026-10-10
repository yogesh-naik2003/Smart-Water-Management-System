package com.watermanagement.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record WaterMeterRequest(
    @NotBlank(message = "Meter number is required")
    String meterNumber,
    @NotBlank(message = "Meter type is required")
    String meterType,
    String unitOfMeasure,
    LocalDate installationDate,
    boolean active
) {}
