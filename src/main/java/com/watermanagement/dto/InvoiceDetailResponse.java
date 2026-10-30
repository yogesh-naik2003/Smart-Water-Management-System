package com.watermanagement.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record InvoiceDetailResponse(
    Long id,
    String cycleName,
    String houseNumber,
    Long apartmentId,
    String apartmentName,
    BigDecimal meteredConsumptionKl,
    BigDecimal baseCharge,
    BigDecimal sharedAreaCharge,
    BigDecimal totalAmount,
    String status,
    OffsetDateTime createdAt
) {}
