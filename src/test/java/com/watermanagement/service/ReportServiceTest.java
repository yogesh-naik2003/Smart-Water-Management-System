package com.watermanagement.service;

import com.watermanagement.dto.ConsumptionReportResponse;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.WaterUsageLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

class ReportServiceTest {

    @Mock
    private WaterUsageLogRepository usageLogRepository;

    @InjectMocks
    private ReportService reportService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testGetFilteredConsumption_WeeklyAndMonthlyFilters() {
        Apartment apt1 = new Apartment("AquaTrack Heights", "101 Skyline", null);
        Household hh1 = new Household(apt1, "A-101");
        WaterMeter m1 = new WaterMeter(hh1, "WM-A101", "ULTRASONIC", "KL", LocalDate.now(), true);

        Apartment apt2 = new Apartment("Green Valley", "202 Valley Rd", null);
        Household hh2 = new Household(apt2, "B-202");
        WaterMeter m2 = new WaterMeter(hh2, "WM-B202", "DIGITAL", "KL", LocalDate.now(), true);

        LocalDate d1 = LocalDate.of(2026, 10, 5);
        LocalDate d2 = LocalDate.of(2026, 10, 12);
        LocalDate d3 = LocalDate.of(2026, 10, 19);

        WaterUsageLog log1 = new WaterUsageLog(m1, d1, new BigDecimal("12.50"), null);
        WaterUsageLog log2 = new WaterUsageLog(m1, d2, new BigDecimal("14.00"), null);
        WaterUsageLog log3 = new WaterUsageLog(m2, d3, new BigDecimal("28.00"), null);

        when(usageLogRepository.findAllWithDetails()).thenReturn(List.of(log1, log2, log3));

        // 1. Monthly Filter - All Apartments & Households
        ConsumptionReportResponse monthlyRes = reportService.getFilteredConsumption(
                "monthly", null, null, null, null, null, null
        );
        assertNotNull(monthlyRes);
        assertEquals("monthly", monthlyRes.frequency());
        assertEquals(3, monthlyRes.totalReadingsCount());
        assertEquals(2, monthlyRes.activeHouseholdsCount());
        assertEquals(0, new BigDecimal("54.50").compareTo(monthlyRes.totalConsumptionKl()));
        assertFalse(monthlyRes.timelinePoints().isEmpty());

        // 2. Weekly Filter - Specific Household Filter (A-101)
        ConsumptionReportResponse weeklyRes = reportService.getFilteredConsumption(
                "weekly", null, null, null, "A-101", null, null
        );
        assertNotNull(weeklyRes);
        assertEquals("weekly", weeklyRes.frequency());
        assertEquals(2, weeklyRes.totalReadingsCount());
        assertEquals(1, weeklyRes.activeHouseholdsCount());
        assertEquals(0, new BigDecimal("26.50").compareTo(weeklyRes.totalConsumptionKl()));

        // 3. Apartment Filter - Specific Apartment (Green Valley)
        ConsumptionReportResponse aptRes = reportService.getFilteredConsumption(
                "weekly", null, "Green Valley", null, null, null, null
        );
        assertNotNull(aptRes);
        assertEquals(1, aptRes.totalReadingsCount());
        assertEquals("B-202", aptRes.detailRows().get(0).houseNumber());
    }
}
