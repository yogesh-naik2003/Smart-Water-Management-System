package com.watermanagement.dto;

import java.math.BigDecimal;

public record InvoiceResponse(
    Long id,
    Long householdId,
    String houseNumber,
    BigDecimal meteredConsumptionKl,
    BigDecimal baseCharge,
    BigDecimal sharedAreaCharge,
    BigDecimal adjustments,
    BigDecimal totalAmount
) {}
