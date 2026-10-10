package com.watermanagement.service;

import com.watermanagement.dto.WaterUsageLogRequest;
import com.watermanagement.dto.WaterUsageLogResponse;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.WaterMeterRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UsageLogServiceTest {

    @Mock
    private WaterUsageLogRepository usageLogRepository;

    @Mock
    private WaterMeterRepository waterMeterRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UsageLogService usageLogService;

    @Test
    void recordUsage_Success() throws Exception {
        WaterMeter meter = new WaterMeter(null, "M-123", "Analog", "KL", LocalDate.now(), true);
        java.lang.reflect.Field idField = WaterMeter.class.getDeclaredField("id");
        idField.setAccessible(true);
        idField.set(meter, 1L);

        WaterUsageLogRequest request = new WaterUsageLogRequest(1L, LocalDate.now(), new BigDecimal("150.0"));
        User user = new User("John", "john@test.com", "hash", "ADMIN");
        WaterUsageLog savedLog = new WaterUsageLog(meter, LocalDate.now(), new BigDecimal("150.0"), user);

        when(userRepository.findByEmail("admin@test.com")).thenReturn(Optional.of(user));
        when(waterMeterRepository.findById(1L)).thenReturn(Optional.of(meter));
        when(usageLogRepository.findByMeterIdAndReadingDate(1L, LocalDate.now())).thenReturn(Optional.empty());
        when(usageLogRepository.save(any(WaterUsageLog.class))).thenReturn(savedLog);

        WaterUsageLogResponse response = usageLogService.recordUsage(request, "admin@test.com");

        assertNotNull(response);
        assertEquals(new BigDecimal("150.0"), response.meterReadingKl());
        verify(usageLogRepository, times(1)).save(any(WaterUsageLog.class));
    }
}
