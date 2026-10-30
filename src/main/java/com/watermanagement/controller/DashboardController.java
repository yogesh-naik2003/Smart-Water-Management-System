package com.watermanagement.controller;

import com.watermanagement.dto.*;
import com.watermanagement.entity.Alert;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.AlertRepository;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@Transactional(readOnly = true)
public class DashboardController {

    private final ApartmentRepository apartmentRepository;
    private final HouseholdRepository householdRepository;
    private final AlertRepository alertRepository;
    private final WaterUsageLogRepository usageLogRepository;

    public DashboardController(ApartmentRepository apartmentRepository, HouseholdRepository householdRepository,
                               AlertRepository alertRepository, WaterUsageLogRepository usageLogRepository) {
        this.apartmentRepository = apartmentRepository;
        this.householdRepository = householdRepository;
        this.alertRepository = alertRepository;
        this.usageLogRepository = usageLogRepository;
    }

    @GetMapping
    public DashboardData getDashboardData() {
        long totalApartments = apartmentRepository.count();
        long totalHouseholds = householdRepository.count();
        long activeAlerts = alertRepository.findAll().stream().filter(a -> !a.isResolved()).count();

        List<WaterUsageLog> allLogs = usageLogRepository.findAll();

        BigDecimal avgDailyUsage = BigDecimal.ZERO;
        if (!allLogs.isEmpty()) {
            BigDecimal totalConsumption = allLogs.stream()
                    .map(WaterUsageLog::getMeterReadingKl)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            avgDailyUsage = totalConsumption.divide(BigDecimal.valueOf(allLogs.size()), 2, RoundingMode.HALF_UP);
        }

        // Real Top Household Consumptions
        Map<Household, BigDecimal> householdTotals = allLogs.stream()
                .filter(l -> l.getMeter() != null && l.getMeter().getHousehold() != null)
                .collect(Collectors.groupingBy(
                        l -> l.getMeter().getHousehold(),
                        Collectors.reducing(BigDecimal.ZERO, WaterUsageLog::getMeterReadingKl, BigDecimal::add)
                ));

        String[] colors = {"#3b82f6", "#ef4444", "#10b981", "#f97316", "#8b5cf6", "#22c55e"};
        int[] colorIdx = {0};
        List<HouseholdConsumption> topConsumptions = householdTotals.entrySet().stream()
                .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
                .limit(6)
                .map(e -> new HouseholdConsumption(
                        e.getKey().getHouseNumber(),
                        e.getValue(),
                        colors[(colorIdx[0]++) % colors.length]
                ))
                .collect(Collectors.toList());

        // Real Alerts from Database
        List<AlertSummary> alerts = alertRepository.findAll().stream()
                .sorted((a, b) -> b.getId().compareTo(a.getId()))
                .limit(4)
                .map(a -> {
                    String type = a.getAlertType() != null ? a.getAlertType().toLowerCase() : "alert";
                    String tagColor = type.contains("overuse") || type.contains("leak") ? "red" : "orange";
                    String title = (a.getHousehold() != null ? a.getHousehold().getHouseNumber() : "") +
                            (a.getApartment() != null ? " \u2014 " + a.getApartment().getName() : "");
                    if (title.isBlank()) {
                        title = a.getAlertType() + " Alert";
                    }
                    return new AlertSummary(title, a.getMessage(), type, tagColor);
                })
                .collect(Collectors.toList());

        // Real Recent Usage Logs
        List<UsageLogSummary> recentLogs = allLogs.stream()
                .sorted((a, b) -> b.getId().compareTo(a.getId()))
                .limit(5)
                .map(log -> {
                    String household = log.getMeter() != null && log.getMeter().getHousehold() != null
                            ? log.getMeter().getHousehold().getHouseNumber() : "N/A";
                    String apartment = log.getMeter() != null && log.getMeter().getHousehold() != null
                            && log.getMeter().getHousehold().getApartment() != null
                            ? log.getMeter().getHousehold().getApartment().getName() : "N/A";
                    boolean isOveruse = log.getMeterReadingKl().compareTo(new BigDecimal("25")) > 0;
                    return new UsageLogSummary(
                            "LOG-" + log.getId(),
                            household,
                            apartment,
                            log.getReadingDate(),
                            log.getMeterReadingKl(),
                            log.getMeterReadingKl(),
                            isOveruse ? "Overuse" : "Normal",
                            isOveruse ? "red" : "green"
                    );
                })
                .collect(Collectors.toList());

        return new DashboardData(
                totalApartments,
                totalHouseholds,
                activeAlerts,
                avgDailyUsage,
                topConsumptions,
                alerts,
                recentLogs
        );
    }
}
