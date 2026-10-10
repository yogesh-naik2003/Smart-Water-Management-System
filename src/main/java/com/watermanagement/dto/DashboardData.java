package com.watermanagement.dto;

import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDate;

public record DashboardData(
    long totalApartments,
    long totalHouseholds,
    long activeAlerts,
    BigDecimal avgDailyUsage,
    List<HouseholdConsumption> topConsumptions,
    List<AlertSummary> alerts,
    List<UsageLogSummary> recentLogs
) {}
