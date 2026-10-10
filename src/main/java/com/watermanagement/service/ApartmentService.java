package com.watermanagement.service;

import com.watermanagement.dto.ApartmentRequest;
import com.watermanagement.dto.ApartmentResponse;
import com.watermanagement.entity.Apartment;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApartmentService {
    
    private final ApartmentRepository apartmentRepository;
    private final UserRepository userRepository;

    public ApartmentService(ApartmentRepository apartmentRepository, UserRepository userRepository) {
        this.apartmentRepository = apartmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ApartmentResponse createApartment(ApartmentRequest request, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new IllegalArgumentException("Admin user not found"));

        Apartment apartment = new Apartment(request.name(), request.address(), admin);
        apartment = apartmentRepository.save(apartment);

        return new ApartmentResponse(apartment.getId(), apartment.getName(), apartment.getAddress());
    }

    public List<ApartmentResponse> getAllApartments() {
        return apartmentRepository.findAll().stream()
                .map(apt -> new ApartmentResponse(apt.getId(), apt.getName(), apt.getAddress()))
                .collect(Collectors.toList());
    }
}
