package com.watermanagement.dto;

import java.math.BigDecimal;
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
        List<InvoiceDetailResponse> invoices
) {
    public record DailyTrendPoint(String period, BigDecimal usage, BigDecimal benchmark) {}
    public record MonthlyTrendPoint(String period, BigDecimal usage, BigDecimal benchmark) {}
    public record BenchmarkPoint(String name, BigDecimal usage, String fill) {}
}
