package com.watermanagement.service;

import com.watermanagement.dto.ResidentDashboardResponse;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.*;
import com.watermanagement.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

class ResidentDashboardServiceTest {

    @Mock
    private HouseholdRepository householdRepository;
    @Mock
    private ResidentRepository residentRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private WaterMeterRepository meterRepository;
    @Mock
    private WaterUsageLogRepository usageLogRepository;
    @Mock
    private TariffPlanRepository tariffPlanRepository;
    @Mock
    private BillingCycleRepository billingCycleRepository;
    @Mock
    private InvoiceRepository invoiceRepository;
    @Mock
    private AlertRepository alertRepository;

    @InjectMocks
    private ResidentDashboardService residentDashboardService;

    private Household testHousehold;
    private WaterMeter testMeter;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        Apartment apt = new Apartment("AquaTrack Heights", "100 Lakeview Blvd", null);
        ReflectionTestUtils.setField(apt, "id", 1L);

        testHousehold = new Household(apt, "A-101");
        ReflectionTestUtils.setField(testHousehold, "id", 10L);

        testMeter = new WaterMeter(testHousehold, "WM-101", "DIGITAL", "KL", LocalDate.now().minusMonths(6), true);
        ReflectionTestUtils.setField(testMeter, "id", 100L);

        when(householdRepository.findAll()).thenReturn(List.of(testHousehold));
        when(householdRepository.findById(10L)).thenReturn(Optional.of(testHousehold));
        when(householdRepository.findAllWithApartment()).thenReturn(List.of(testHousehold));
        when(meterRepository.findByHouseholdId(10L)).thenReturn(List.of(testMeter));
        when(invoiceRepository.findAllWithDetails()).thenReturn(Collections.emptyList());
        when(alertRepository.findByHouseholdId(10L)).thenReturn(Collections.emptyList());
    }

    @Test
    void testDashboard_DefaultZero_WhenNoAdminReadingsForMonth() {
        // Given: Admin has not entered any logs for November 2026
        when(usageLogRepository.findAllWithDetails()).thenReturn(Collections.emptyList());

        // When: Resident views dashboard for November 2026
        ResidentDashboardResponse response = residentDashboardService.getDashboardForResident(
                null, 10L, "A-101", "November 2026"
        );

        // Then: Usage and Bill MUST be strictly 0.00
        assertNotNull(response);
        assertEquals(0, BigDecimal.ZERO.compareTo(response.currentMonthUsageKl()), "Usage must be 0.00 kL by default");
        assertEquals(0, BigDecimal.ZERO.compareTo(response.estimatedBill()), "Bill must be ₹0.00 by default");
        assertEquals(0, BigDecimal.ZERO.compareTo(response.baseCharge()), "Base charge must be ₹0.00");
        assertEquals(0, BigDecimal.ZERO.compareTo(response.sharedCharge()), "Shared charge must be ₹0.00");
        assertEquals(0, response.percentOfTier(), "Percent of tier must be 0");
        assertFalse(response.hasAdminUpdated(), "hasAdminUpdated must be false when admin has not entered logs");
        assertEquals(0, response.readingsCount(), "readingsCount must be 0");
        assertEquals("November 2026", response.selectedMonth());
    }

    @Test
    void testDashboard_UpdatesDynamically_WhenAdminEntersReadings() {
        // Given: Admin enters two readings for October 2026 (8.0 kL and 6.5 kL = 14.5 kL total)
        WaterUsageLog log1 = new WaterUsageLog(testMeter, LocalDate.of(2026, 10, 5), new BigDecimal("8.00"), null);
        WaterUsageLog log2 = new WaterUsageLog(testMeter, LocalDate.of(2026, 10, 20), new BigDecimal("6.50"), null);

        when(usageLogRepository.findAllWithDetails()).thenReturn(List.of(log1, log2));

        // When: Resident filters by "October 2026"
        ResidentDashboardResponse response = residentDashboardService.getDashboardForResident(
                null, 10L, "A-101", "October 2026"
        );

        // Then: Usage and Bill must update to reflect admin readings
        assertNotNull(response);
        assertEquals(0, new BigDecimal("14.50").compareTo(response.currentMonthUsageKl()), "Usage must equal 14.50 kL");
        assertTrue(response.estimatedBill().compareTo(BigDecimal.ZERO) > 0, "Bill must be greater than 0");
        assertTrue(response.baseCharge().compareTo(BigDecimal.ZERO) > 0, "Base charge must be calculated");
        assertTrue(response.hasAdminUpdated(), "hasAdminUpdated must be true");
        assertEquals(2, response.readingsCount(), "readingsCount must equal 2");
        assertEquals("October 2026", response.selectedMonth());
    }

    @Test
    void testDashboard_AvailableMonthsContainsTargetAndHistory() {
        when(usageLogRepository.findAllWithDetails()).thenReturn(Collections.emptyList());

        ResidentDashboardResponse response = residentDashboardService.getDashboardForResident(
                null, 10L, "A-101", null
        );

        assertNotNull(response.availableMonths());
        assertFalse(response.availableMonths().isEmpty(), "availableMonths must not be empty");
        assertTrue(response.availableMonths().size() >= 6, "Must contain at least 6 months for filtering");
    }
}
