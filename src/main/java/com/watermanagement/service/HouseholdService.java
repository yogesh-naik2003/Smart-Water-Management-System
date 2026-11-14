package com.watermanagement.service;

import com.watermanagement.dto.*;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Resident;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.ResidentRepository;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HouseholdService {

    private final HouseholdRepository householdRepository;
    private final ApartmentRepository apartmentRepository;
    private final ResidentRepository residentRepository;
    private final UserRepository userRepository;
    private final com.watermanagement.repository.WaterMeterRepository meterRepository;

    public HouseholdService(HouseholdRepository householdRepository, ApartmentRepository apartmentRepository, ResidentRepository residentRepository, UserRepository userRepository, com.watermanagement.repository.WaterMeterRepository meterRepository) {
        this.householdRepository = householdRepository;
        this.apartmentRepository = apartmentRepository;
        this.residentRepository = residentRepository;
        this.userRepository = userRepository;
        this.meterRepository = meterRepository;
    }

    @Transactional
    public HouseholdResponse createHousehold(Long apartmentId, HouseholdRequest request) {
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        Household household = new Household(apartment, request.houseNumber());
        household = householdRepository.save(household);

        String defaultMeterNum = "MTR-" + apartment.getId() + "-" + request.houseNumber().replaceAll("\\s+", "");
        if (meterRepository.findByMeterNumber(defaultMeterNum).isEmpty()) {
            com.watermanagement.entity.WaterMeter meter = new com.watermanagement.entity.WaterMeter(
                    household,
                    defaultMeterNum,
                    "SMART_DIGITAL",
                    "KL",
                    java.time.LocalDate.now(),
                    true
            );
            meterRepository.save(meter);
        }

        return new HouseholdResponse(household.getId(), apartment.getId(), household.getHouseNumber());
    }

    public HouseholdResponse getHousehold(Long householdId) {
        Household household = householdRepository.findById(householdId)
                .orElseThrow(() -> new IllegalArgumentException("Household not found"));
        return new HouseholdResponse(household.getId(), household.getApartment().getId(), household.getHouseNumber());
    }

    public java.util.List<HouseholdResponse> getAllHouseholds() {
        return householdRepository.findAllWithApartment().stream()
                .map(h -> new HouseholdResponse(h.getId(), h.getApartment().getId(), h.getHouseNumber()))
                .collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public ResidentResponse assignResident(Long householdId, ResidentRequest request) {
        Household household = householdRepository.findById(householdId)
                .orElseThrow(() -> new IllegalArgumentException("Household not found"));

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (residentRepository.findByUserId(user.getId()).isPresent()) {
            throw new IllegalArgumentException("User is already assigned as a resident to a household");
        }

        Resident resident = new Resident(user, household, user.getFullName(), request.phone());
        resident = residentRepository.save(resident);

        return new ResidentResponse(resident.getId(), user.getId(), household.getId(), resident.getFullName(), resident.getPhone());
    }
}
