package com.watermanagement.dto;
import java.math.BigDecimal;
import java.time.LocalDate;

public record UsageLogSummary(
    String logId, 
    String household, 
    String apartment, 
    LocalDate date, 
    BigDecimal reading, 
    BigDecimal consumption, 
    String status,
    String tagColor
) {}
