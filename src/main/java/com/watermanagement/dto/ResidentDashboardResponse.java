package com.watermanagement.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record ResidentDashboardResponse(
        Long householdId,
        String houseNumber,
        Long apartmentId,
        String apartmentName,
        String meterNumber,
        BigDecimal currentMonthUsageKl,
        BigDecimal tier1LimitKl,
        int percentOfTier,
        BigDecimal estimatedBill,
        BigDecimal baseCharge,
        BigDecimal sharedCharge,
        String peerRank,
        String activeBillingCycle,
        String cycleClosingText,
        List<DailyTrendPoint> dailyTrendData,
        List<MonthlyTrendPoint> monthlyTrendData,
        List<BenchmarkPoint> peerBenchmarkData,
        List<InvoiceDetailResponse> invoices,
        List<ResidentAlertItem> activeAlerts,
        boolean hasOveruseAlert,
        String overuseAlertMessage
) {
    public record DailyTrendPoint(String period, BigDecimal usage, BigDecimal benchmark) {}
    public record MonthlyTrendPoint(String period, BigDecimal usage, BigDecimal benchmark) {}
    public record BenchmarkPoint(String name, BigDecimal usage, String fill) {}
    public record ResidentAlertItem(Long id, String alertType, String message, OffsetDateTime createdAt, boolean resolved) {}
}
