package com.watermanagement.dto;

import java.math.BigDecimal;
import java.util.List;

public record ConsumptionReportResponse(
        String frequency,
        String selectedApartment,
        String selectedHousehold,
        BigDecimal totalConsumptionKl,
        BigDecimal averageConsumptionKl,
        int totalReadingsCount,
        int activeHouseholdsCount,
        List<PeriodConsumptionPoint> timelinePoints,
        List<HouseholdConsumptionSummary> householdSummaries,
        List<ConsumptionDetailRow> detailRows
) {
    public record PeriodConsumptionPoint(
            String period,
            BigDecimal usageKl,
            BigDecimal averageUsageKl,
            int readingsCount
    ) {}

    public record HouseholdConsumptionSummary(
            String houseNumber,
            String apartmentName,
            BigDecimal totalUsageKl,
            BigDecimal averageReadingKl,
            int readingsCount,
            String status,
            String tagColor
    ) {}

    public record ConsumptionDetailRow(
            Long logId,
            String readingDate,
            String period,
            String houseNumber,
            String apartmentName,
            String meterNumber,
            BigDecimal readingKl,
            String status,
            String tagColor
    ) {}
}
