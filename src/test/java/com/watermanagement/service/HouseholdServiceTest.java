package com.watermanagement.service;

import com.watermanagement.dto.HouseholdRequest;
import com.watermanagement.dto.HouseholdResponse;
import com.watermanagement.dto.ResidentRequest;
import com.watermanagement.dto.ResidentResponse;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Resident;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.ResidentRepository;
import com.watermanagement.repository.WaterMeterRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class HouseholdServiceTest {

    @Mock
    private HouseholdRepository householdRepository;

    @Mock
    private ApartmentRepository apartmentRepository;

    @Mock
    private ResidentRepository residentRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private WaterMeterRepository meterRepository;

    @Mock
    private WaterUsageLogRepository usageLogRepository;

    @InjectMocks
    private HouseholdService householdService;

    @Test
    void createHousehold_Success() {
        Apartment apartment = new Apartment("Sunrise", "123 Main St", null);
        ReflectionTestUtils.setField(apartment, "id", 1L);
        HouseholdRequest request = new HouseholdRequest("A101");
        Household savedHousehold = new Household(apartment, "A101");
        ReflectionTestUtils.setField(savedHousehold, "id", 1L);

        when(apartmentRepository.findById(1L)).thenReturn(Optional.of(apartment));
        when(householdRepository.save(any(Household.class))).thenReturn(savedHousehold);
        when(meterRepository.findByMeterNumber(anyString())).thenReturn(Optional.empty());

        HouseholdResponse response = householdService.createHousehold(1L, request);

        assertNotNull(response);
        assertEquals("A101", response.houseNumber());
        verify(householdRepository, times(1)).save(any(Household.class));
    }

    @Test
    void assignResident_Success() {
        Apartment apartment = new Apartment("Sunrise", "123 Main St", null);
        Household household = new Household(apartment, "A101");
        User user = new User("John Doe", "john@test.com", "hash", "RESIDENT");
        ResidentRequest request = new ResidentRequest("john@test.com", "1234567890");
        Resident savedResident = new Resident(user, household, "John Doe", "1234567890");

        when(householdRepository.findById(1L)).thenReturn(Optional.of(household));
        when(userRepository.findByEmail("john@test.com")).thenReturn(Optional.of(user));
        when(residentRepository.findByUserId(user.getId())).thenReturn(Optional.empty());
        when(residentRepository.save(any(Resident.class))).thenReturn(savedResident);

        ResidentResponse response = householdService.assignResident(1L, request);

        assertNotNull(response);
        assertEquals("John Doe", response.fullName());
        verify(residentRepository, times(1)).save(any(Resident.class));
    }
}
