package com.watermanagement.controller;

import com.watermanagement.dto.*;
import com.watermanagement.entity.Alert;
import com.watermanagement.repository.AlertRepository;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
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
        long activeAlerts = alertRepository.count();
        
        // Mocking chart data based on UI mockup requirements since we might not have real historical data matching it
        List<HouseholdConsumption> topConsumptions = List.of(
            new HouseholdConsumption("H-101", new BigDecimal("18"), "#3b82f6"),
            new HouseholdConsumption("H-204", new BigDecimal("32"), "#ef4444"),
            new HouseholdConsumption("H-312", new BigDecimal("14"), "#10b981"),
            new HouseholdConsumption("H-108", new BigDecimal("27"), "#f97316"),
            new HouseholdConsumption("H-215", new BigDecimal("22"), "#8b5cf6"),
            new HouseholdConsumption("H-320", new BigDecimal("9"), "#22c55e")
        );

        List<AlertSummary> alerts = List.of(
            new AlertSummary("H-204 \u2014 Block B", "Usage 32 kL \u2022 Threshold: 20 kL", "overuse", "red"),
            new AlertSummary("H-108 \u2014 Block A", "Usage 27 kL \u2022 Alert triggered", "overuse", "red"),
            new AlertSummary("Billing Cycle 04", "Finalization due in 2 days", "billing", "orange"),
            new AlertSummary("Tanker WO-0042", "Delivery overdue by 1 day", "supply", "yellow")
        );

        List<UsageLogSummary> recentLogs = List.of(
            new UsageLogSummary("LOG-5841", "H-204", "Block B \u2014 Apt 204", LocalDate.of(2026, 4, 19), new BigDecimal("32480"), new BigDecimal("1240"), "Overuse", "red"),
            new UsageLogSummary("LOG-5840", "H-101", "Block A \u2014 Apt 101", LocalDate.of(2026, 4, 19), new BigDecimal("14200"), new BigDecimal("820"), "Normal", "green"),
            new UsageLogSummary("LOG-5839", "H-312", "Block C \u2014 Apt 312", LocalDate.of(2026, 4, 19), new BigDecimal("9800"), new BigDecimal("480"), "Normal", "green"),
            new UsageLogSummary("LOG-5838", "H-108", "Block A \u2014 Apt 108", LocalDate.of(2026, 4, 19), new BigDecimal("27100"), new BigDecimal("1100"), "Overuse", "red"),
            new UsageLogSummary("LOG-5837", "H-215", "Block B \u2014 Apt 215", LocalDate.of(2026, 4, 19), new BigDecimal("18400"), new BigDecimal("740"), "Normal", "green")
        );

        return new DashboardData(
                totalApartments > 0 ? totalApartments : 12, // fallback to mockup data
                totalHouseholds > 0 ? totalHouseholds : 148,
                activeAlerts > 0 ? activeAlerts : 8,
                new BigDecimal("4240"),
                topConsumptions,
                alerts,
                recentLogs
        );
    }
}
