package com.watermanagement.service;

import com.watermanagement.dto.*;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Resident;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.ResidentRepository;
import com.watermanagement.repository.WaterMeterRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class HouseholdService {

    private final HouseholdRepository householdRepository;
    private final ApartmentRepository apartmentRepository;
    private final ResidentRepository residentRepository;
    private final UserRepository userRepository;
    private final WaterMeterRepository meterRepository;
    private final WaterUsageLogRepository usageLogRepository;
    private final AlertEngineService alertEngineService;

    public HouseholdService(HouseholdRepository householdRepository,
                            ApartmentRepository apartmentRepository,
                            ResidentRepository residentRepository,
                            UserRepository userRepository,
                            WaterMeterRepository meterRepository,
                            WaterUsageLogRepository usageLogRepository,
                            AlertEngineService alertEngineService) {
        this.householdRepository = householdRepository;
        this.apartmentRepository = apartmentRepository;
        this.residentRepository = residentRepository;
        this.userRepository = userRepository;
        this.meterRepository = meterRepository;
        this.usageLogRepository = usageLogRepository;
        this.alertEngineService = alertEngineService;
    }

    @Transactional
    public HouseholdResponse createHousehold(Long apartmentId, HouseholdRequest request) {
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        Household household = new Household(apartment, request.houseNumber());
        household = householdRepository.save(household);

        String defaultMeterNum = "MTR-" + apartment.getId() + "-" + request.houseNumber().replaceAll("\\s+", "");
        if (meterRepository.findByMeterNumber(defaultMeterNum).isEmpty()) {
            WaterMeter meter = new WaterMeter(
                    household,
                    defaultMeterNum,
                    "SMART_DIGITAL",
                    "KL",
                    LocalDate.now(),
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

    public List<HouseholdResponse> getAllHouseholds() {
        return householdRepository.findAllWithApartment().stream()
                .map(h -> new HouseholdResponse(h.getId(), h.getApartment().getId(), h.getHouseNumber()))
                .collect(Collectors.toList());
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

    @Transactional
    public ManualHouseholdEntryResponse manualHouseholdEntry(ManualHouseholdEntryRequest request, String currentUserEmail) {
        String targetAptName = (request.apartmentName() != null && !request.apartmentName().trim().isEmpty())
                ? request.apartmentName().trim()
                : "AquaTrack Heights";

        Apartment apartment = apartmentRepository.findAll().stream()
                .filter(a -> a.getName() != null && a.getName().equalsIgnoreCase(targetAptName))
                .findFirst()
                .orElseGet(() -> {
                    Apartment newApt = new Apartment(targetAptName, "Green Valley Boulevard", null);
                    return apartmentRepository.save(newApt);
                });

        String cleanHouseNumber = request.houseNumber().trim();
        Household household = householdRepository.findByApartmentIdAndHouseNumber(apartment.getId(), cleanHouseNumber)
                .orElseGet(() -> {
                    Household newHh = new Household(apartment, cleanHouseNumber);
                    return householdRepository.save(newHh);
                });

        String meterNum = (request.meterNumber() != null && !request.meterNumber().trim().isEmpty())
                ? request.meterNumber().trim()
                : "MTR-" + apartment.getId() + "-" + cleanHouseNumber.replaceAll("\\s+", "");

        WaterMeter meter = meterRepository.findByMeterNumber(meterNum)
                .orElseGet(() -> {
                    WaterMeter newMeter = new WaterMeter(
                            household,
                            meterNum,
                            "SMART_DIGITAL",
                            "KL",
                            LocalDate.now(),
                            true
                    );
                    return meterRepository.save(newMeter);
                });

        LocalDate date = request.readingDate() != null ? request.readingDate() : LocalDate.now();
        BigDecimal reading = request.readingKl() != null ? request.readingKl() : BigDecimal.valueOf(14.00);

        User recorder = null;
        if (currentUserEmail != null) {
            recorder = userRepository.findByEmail(currentUserEmail).orElse(null);
        }
        if (recorder == null) {
            recorder = userRepository.findAll().stream().findFirst().orElse(null);
        }

        Optional<WaterUsageLog> existingLog = usageLogRepository.findByMeterIdAndReadingDate(meter.getId(), date);
        if (existingLog.isPresent()) {
            existingLog.get().setMeterReadingKl(reading);
            usageLogRepository.save(existingLog.get());
        } else {
            WaterUsageLog log = new WaterUsageLog(meter, date, reading, recorder);
            usageLogRepository.save(log);
        }

        alertEngineService.evaluateReadingForAlerts(household, meter, date, reading);

        if (request.residentEmail() != null && !request.residentEmail().trim().isEmpty()) {
            String email = request.residentEmail().trim();
            Optional<User> uOpt = userRepository.findByEmail(email);
            User residentUser;
            if (uOpt.isPresent()) {
                residentUser = uOpt.get();
            } else {
                residentUser = new User(
                        request.residentName() != null && !request.residentName().trim().isEmpty() ? request.residentName().trim() : "Resident " + cleanHouseNumber,
                        email,
                        "$2a$10$w09uCksuV8l8Z4oH4p7N8e",
                        "RESIDENT"
                );
                residentUser = userRepository.save(residentUser);
            }
            if (residentRepository.findByUserId(residentUser.getId()).isEmpty()) {
                Resident res = new Resident(residentUser, household, residentUser.getFullName(), "9876543210");
                residentRepository.save(res);
            }
        }

        return new ManualHouseholdEntryResponse(
                household.getId(),
                apartment.getId(),
                apartment.getName(),
                household.getHouseNumber(),
                meter.getMeterNumber(),
                reading,
                date,
                "Household Unit " + household.getHouseNumber() + " with reading (" + reading + " kL on " + date + ") successfully saved."
        );
    }
}
