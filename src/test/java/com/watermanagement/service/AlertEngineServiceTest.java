package com.watermanagement.service;

import com.watermanagement.entity.Alert;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.AlertRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.WaterMeterRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class AlertEngineServiceTest {

    @Mock
    private HouseholdRepository householdRepository;
    @Mock
    private WaterMeterRepository meterRepository;
    @Mock
    private WaterUsageLogRepository usageLogRepository;
    @Mock
    private AlertRepository alertRepository;
    @Mock
    private EmailService emailService;

    @InjectMocks
    private AlertEngineService alertEngineService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testAnomalyDetection_HighUsageThreshold() {
        Apartment apartment = new Apartment("Apt1", "Addr1", null);
        com.watermanagement.user.User admin = mock(com.watermanagement.user.User.class);
        when(admin.getEmail()).thenReturn("admin@test.com");
        ReflectionTestUtils.setField(apartment, "createdBy", admin);
        Household household = new Household(apartment, "101");
        ReflectionTestUtils.setField(household, "id", 1L);

        WaterMeter meter = new WaterMeter(household, "M1", "DIGITAL", "KL", java.time.LocalDate.now(), true);
        ReflectionTestUtils.setField(meter, "id", 10L);

        when(householdRepository.findAll()).thenReturn(List.of(household));
        when(meterRepository.findByHouseholdId(1L)).thenReturn(List.of(meter));

        LocalDate yesterday = LocalDate.now().minusDays(1);
        
        List<WaterUsageLog> logs = new ArrayList<>();
        // Single log over the threshold of 30.00
        logs.add(new WaterUsageLog(meter, yesterday, new BigDecimal("35.0"), null));
        
        when(usageLogRepository.findByMeterIdAndReadingDateBetween(eq(10L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(logs);

        alertEngineService.runAnomalyDetection();

        ArgumentCaptor<Alert> alertCaptor = ArgumentCaptor.forClass(Alert.class);
        verify(alertRepository, times(1)).save(alertCaptor.capture());

        Alert alert = alertCaptor.getValue();
        assertEquals("HIGH_USAGE", alert.getAlertType());
    }

    @Test
    void testAnomalyDetection_PotentialLeak() {
        Apartment apartment = new Apartment("Apt1", "Addr1", null);
        com.watermanagement.user.User admin = mock(com.watermanagement.user.User.class);
        when(admin.getEmail()).thenReturn("admin@test.com");
        ReflectionTestUtils.setField(apartment, "createdBy", admin);
        Household household = new Household(apartment, "102");
        ReflectionTestUtils.setField(household, "id", 2L);

        WaterMeter meter = new WaterMeter(household, "M2", "DIGITAL", "KL", java.time.LocalDate.now(), true);
        ReflectionTestUtils.setField(meter, "id", 20L);

        when(householdRepository.findAll()).thenReturn(List.of(household));
        when(meterRepository.findByHouseholdId(2L)).thenReturn(List.of(meter));

        LocalDate yesterday = LocalDate.now().minusDays(1);
        
        List<WaterUsageLog> logs = new ArrayList<>();
        // Generate 7 days of normal usage (approx 5 KL)
        for (int i = 7; i > 1; i--) {
            logs.add(new WaterUsageLog(meter, LocalDate.now().minusDays(i), new BigDecimal("5.0"), null));
        }
        
        // Yesterday's usage is a huge anomaly (20 KL) compared to 5 KL average
        logs.add(new WaterUsageLog(meter, yesterday, new BigDecimal("20.0"), null));

        when(usageLogRepository.findByMeterIdAndReadingDateBetween(eq(20L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(logs);

        alertEngineService.runAnomalyDetection();

        ArgumentCaptor<Alert> alertCaptor = ArgumentCaptor.forClass(Alert.class);
        verify(alertRepository, times(1)).save(alertCaptor.capture());

        Alert alert = alertCaptor.getValue();
        assertEquals("POTENTIAL_LEAK", alert.getAlertType());
    }
}
