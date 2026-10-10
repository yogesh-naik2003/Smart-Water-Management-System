package com.watermanagement.service;

import com.watermanagement.dto.WaterMeterRequest;
import com.watermanagement.dto.WaterMeterResponse;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.WaterMeterRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MeterServiceTest {

    @Mock
    private WaterMeterRepository waterMeterRepository;

    @Mock
    private HouseholdRepository householdRepository;

    @InjectMocks
    private MeterService meterService;

    @Test
    void configureMeter_Success() {
        Household household = new Household(null, "A101");
        WaterMeterRequest request = new WaterMeterRequest("M-12345", "Analog", "KL", LocalDate.now(), true);
        WaterMeter savedMeter = new WaterMeter(household, "M-12345", "Analog", "KL", LocalDate.now(), true);

        when(householdRepository.findById(1L)).thenReturn(Optional.of(household));
        when(waterMeterRepository.findByMeterNumber("M-12345")).thenReturn(Optional.empty());
        when(waterMeterRepository.save(any(WaterMeter.class))).thenReturn(savedMeter);

        WaterMeterResponse response = meterService.configureMeter(1L, request);

        assertNotNull(response);
        assertEquals("M-12345", response.meterNumber());
        verify(waterMeterRepository, times(1)).save(any(WaterMeter.class));
    }
}
