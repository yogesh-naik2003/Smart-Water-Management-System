package com.watermanagement.controller;

import com.watermanagement.dto.MonthlyReportData;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.WaterUsageLogRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final WaterUsageLogRepository usageLogRepository;

    public ReportController(WaterUsageLogRepository usageLogRepository) {
        this.usageLogRepository = usageLogRepository;
    }

    @GetMapping("/monthly-consumption")
    public List<MonthlyReportData> getMonthlyConsumption() {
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
}
