package com.watermanagement.service;

import com.watermanagement.dto.ApartmentRequest;
import com.watermanagement.dto.ApartmentResponse;
import com.watermanagement.entity.Apartment;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApartmentServiceTest {

    @Mock
    private ApartmentRepository apartmentRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ApartmentService apartmentService;

    @Test
    void createApartment_Success() {
        User admin = new User("Admin", "admin@test.com", "hash", "ADMIN");
        ApartmentRequest request = new ApartmentRequest("Sunrise", "123 Main St");
        Apartment savedApt = new Apartment("Sunrise", "123 Main St", admin);

        when(userRepository.findByEmail("admin@test.com")).thenReturn(Optional.of(admin));
        when(apartmentRepository.save(any(Apartment.class))).thenReturn(savedApt);

        ApartmentResponse response = apartmentService.createApartment(request, "admin@test.com");

        assertNotNull(response);
        assertEquals("Sunrise", response.name());
        verify(apartmentRepository, times(1)).save(any(Apartment.class));
    }

    @Test
    void createApartment_UserNotFound() {
        ApartmentRequest request = new ApartmentRequest("Sunrise", "123 Main St");
        when(userRepository.findByEmail("admin@test.com")).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> 
            apartmentService.createApartment(request, "admin@test.com"));
    }
}
