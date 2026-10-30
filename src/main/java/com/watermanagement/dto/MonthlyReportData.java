package com.watermanagement.dto;

import java.math.BigDecimal;

public record MonthlyReportData(
    String name,
    BigDecimal usage
) {}
