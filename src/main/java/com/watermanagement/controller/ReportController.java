package com.watermanagement.controller;

import com.watermanagement.dto.ConsumptionReportResponse;
import com.watermanagement.dto.MonthlyReportData;
import com.watermanagement.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/monthly-consumption")
    public List<MonthlyReportData> getMonthlyConsumption() {
        return reportService.getMonthlyConsumptionLegacy();
    }

    @GetMapping("/consumption")
    public ConsumptionReportResponse getFilteredConsumption(
            @RequestParam(name = "frequency", defaultValue = "monthly") String frequency,
            @RequestParam(name = "apartmentId", required = false) Long apartmentId,
            @RequestParam(name = "apartmentName", required = false) String apartmentName,
            @RequestParam(name = "householdId", required = false) Long householdId,
            @RequestParam(name = "houseNumber", required = false) String houseNumber,
            @RequestParam(name = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(name = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        return reportService.getFilteredConsumption(frequency, apartmentId, apartmentName, householdId, houseNumber, startDate, endDate);
    }
}
