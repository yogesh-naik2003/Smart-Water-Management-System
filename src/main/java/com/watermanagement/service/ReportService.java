package com.watermanagement.service;

import com.watermanagement.dto.ConsumptionReportResponse;
import com.watermanagement.dto.ConsumptionReportResponse.*;
import com.watermanagement.dto.MonthlyReportData;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.WaterUsageLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ReportService {

    private final WaterUsageLogRepository usageLogRepository;

    public ReportService(WaterUsageLogRepository usageLogRepository) {
        this.usageLogRepository = usageLogRepository;
    }

    public List<MonthlyReportData> getMonthlyConsumptionLegacy() {
        List<WaterUsageLog> logs = usageLogRepository.findAll();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy");

        Map<String, BigDecimal> monthlyTotals = new LinkedHashMap<>();
        for (WaterUsageLog log : logs) {
            String month = log.getReadingDate().format(formatter);
            monthlyTotals.merge(month, log.getMeterReadingKl(), BigDecimal::add);
        }

        return monthlyTotals.entrySet().stream()
                .map(entry -> new MonthlyReportData(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    public ConsumptionReportResponse getFilteredConsumption(
            String frequency,
            Long apartmentId,
            String apartmentName,
            Long householdId,
            String houseNumber,
            LocalDate startDate,
            LocalDate endDate) {

        String freq = (frequency != null && frequency.trim().equalsIgnoreCase("weekly")) ? "weekly" : "monthly";

        List<WaterUsageLog> allLogs = usageLogRepository.findAllWithDetails();

        // 1. Filter logs by apartment, household, and dates
        List<WaterUsageLog> filtered = allLogs.stream()
                .filter(l -> {
                    if (l.getMeter() == null || l.getMeter().getHousehold() == null) return false;
                    var hh = l.getMeter().getHousehold();
                    var apt = hh.getApartment();

                    if (apartmentId != null && apt != null && !apartmentId.equals(apt.getId())) {
                        return false;
                    }
                    if (apartmentName != null && !apartmentName.isBlank() && !"ALL".equalsIgnoreCase(apartmentName)) {
                        if (apt == null || !apt.getName().equalsIgnoreCase(apartmentName.trim())) {
                            return false;
                        }
                    }
                    if (householdId != null && !householdId.equals(hh.getId())) {
                        return false;
                    }
                    if (houseNumber != null && !houseNumber.isBlank() && !"ALL".equalsIgnoreCase(houseNumber)) {
                        if (!hh.getHouseNumber().equalsIgnoreCase(houseNumber.trim())) {
                            return false;
                        }
                    }
                    if (startDate != null && l.getReadingDate().isBefore(startDate)) {
                        return false;
                    }
                    if (endDate != null && l.getReadingDate().isAfter(endDate)) {
                        return false;
                    }
                    return true;
                })
                .collect(Collectors.toList());

        BigDecimal totalConsumption = BigDecimal.ZERO;
        for (WaterUsageLog log : filtered) {
            totalConsumption = totalConsumption.add(log.getMeterReadingKl());
        }

        int totalReadings = filtered.size();
        Set<String> distinctHouseholds = new HashSet<>();
        for (WaterUsageLog log : filtered) {
            if (log.getMeter() != null && log.getMeter().getHousehold() != null) {
                distinctHouseholds.add(log.getMeter().getHousehold().getHouseNumber());
            }
        }
        int activeHhCount = distinctHouseholds.size();

        BigDecimal avgConsumption = BigDecimal.ZERO;
        if (totalReadings > 0) {
            avgConsumption = totalConsumption.divide(BigDecimal.valueOf(totalReadings), 2, RoundingMode.HALF_UP);
        }

        // 2. Aggregate timeline points by frequency
        Map<LocalDate, List<WaterUsageLog>> groupedTimeline = new TreeMap<>();
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("MMM yyyy");
        DateTimeFormatter weekDayFmt = DateTimeFormatter.ofPattern("dd MMM");

        for (WaterUsageLog log : filtered) {
            LocalDate keyDate;
            if ("weekly".equals(freq)) {
                keyDate = log.getReadingDate().with(DayOfWeek.MONDAY);
            } else {
                keyDate = log.getReadingDate().withDayOfMonth(1);
            }
            groupedTimeline.computeIfAbsent(keyDate, k -> new ArrayList<>()).add(log);
        }

        List<PeriodConsumptionPoint> timelinePoints = new ArrayList<>();
        for (Map.Entry<LocalDate, List<WaterUsageLog>> entry : groupedTimeline.entrySet()) {
            LocalDate keyDate = entry.getKey();
            List<WaterUsageLog> periodLogs = entry.getValue();

            String label;
            if ("weekly".equals(freq)) {
                LocalDate weekEnd = keyDate.plusDays(6);
                label = keyDate.format(weekDayFmt) + " - " + weekEnd.format(weekDayFmt);
            } else {
                label = keyDate.format(monthFmt);
            }

            BigDecimal periodUsage = BigDecimal.ZERO;
            for (WaterUsageLog l : periodLogs) {
                periodUsage = periodUsage.add(l.getMeterReadingKl());
            }

            BigDecimal periodAvg = periodUsage.divide(BigDecimal.valueOf(periodLogs.size()), 2, RoundingMode.HALF_UP);
            timelinePoints.add(new PeriodConsumptionPoint(label, periodUsage, periodAvg, periodLogs.size()));
        }

        // 3. Aggregate Household Summaries
        Map<String, List<WaterUsageLog>> byHousehold = filtered.stream()
                .collect(Collectors.groupingBy(l -> l.getMeter().getHousehold().getHouseNumber()));

        List<HouseholdConsumptionSummary> householdSummaries = new ArrayList<>();
        for (Map.Entry<String, List<WaterUsageLog>> entry : byHousehold.entrySet()) {
            String hNum = entry.getKey();
            List<WaterUsageLog> hhLogs = entry.getValue();
            String aptName = hhLogs.get(0).getMeter().getHousehold().getApartment() != null
                    ? hhLogs.get(0).getMeter().getHousehold().getApartment().getName() : "General";

            BigDecimal hhTotal = BigDecimal.ZERO;
            for (WaterUsageLog l : hhLogs) {
                hhTotal = hhTotal.add(l.getMeterReadingKl());
            }
            BigDecimal hhAvg = hhTotal.divide(BigDecimal.valueOf(hhLogs.size()), 2, RoundingMode.HALF_UP);

            String status = "Normal";
            String tagColor = "green";
            if (hhTotal.compareTo(new BigDecimal("30.00")) > 0) {
                status = "High Usage";
                tagColor = "red";
            } else if (hhTotal.compareTo(new BigDecimal("15.00")) > 0) {
                status = "Tier 2";
                tagColor = "orange";
            }

            householdSummaries.add(new HouseholdConsumptionSummary(hNum, aptName, hhTotal, hhAvg, hhLogs.size(), status, tagColor));
        }

        householdSummaries.sort((a, b) -> b.totalUsageKl().compareTo(a.totalUsageKl()));

        // 4. Detail Rows
        List<ConsumptionDetailRow> detailRows = filtered.stream()
                .sorted((a, b) -> b.getReadingDate().compareTo(a.getReadingDate()))
                .map(l -> {
                    String hNum = l.getMeter().getHousehold().getHouseNumber();
                    String aName = l.getMeter().getHousehold().getApartment() != null
                            ? l.getMeter().getHousehold().getApartment().getName() : "General";
                    String mNum = l.getMeter().getMeterNumber();
                    String period;
                    if ("weekly".equals(freq)) {
                        LocalDate wStart = l.getReadingDate().with(DayOfWeek.MONDAY);
                        period = wStart.format(weekDayFmt) + " - " + wStart.plusDays(6).format(weekDayFmt);
                    } else {
                        period = l.getReadingDate().format(monthFmt);
                    }

                    boolean isHigh = l.getMeterReadingKl().compareTo(new BigDecimal("25.00")) > 0;
                    return new ConsumptionDetailRow(
                            l.getId(),
                            l.getReadingDate().toString(),
                            period,
                            hNum,
                            aName,
                            mNum,
                            l.getMeterReadingKl(),
                            isHigh ? "Overuse" : "Normal",
                            isHigh ? "red" : "green"
                    );
                })
                .collect(Collectors.toList());

        String displayApt = (apartmentName != null && !apartmentName.isBlank()) ? apartmentName : "All Apartments";
        String displayHh = (houseNumber != null && !houseNumber.isBlank()) ? houseNumber : "All Households";

        return new ConsumptionReportResponse(
                freq,
                displayApt,
                displayHh,
                totalConsumption,
                avgConsumption,
                totalReadings,
                activeHhCount,
                timelinePoints,
                householdSummaries,
                detailRows
        );
    }
}
