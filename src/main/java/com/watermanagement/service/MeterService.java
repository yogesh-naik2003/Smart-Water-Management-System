package com.watermanagement.service;

import com.watermanagement.dto.*;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.WaterMeterRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MeterService {

    private final WaterMeterRepository meterRepository;
    private final HouseholdRepository householdRepository;

    public MeterService(WaterMeterRepository meterRepository, HouseholdRepository householdRepository) {
        this.meterRepository = meterRepository;
        this.householdRepository = householdRepository;
    }

    @Transactional
    public WaterMeterResponse configureMeter(Long householdId, WaterMeterRequest request) {
        Household household = householdRepository.findById(householdId)
                .orElseThrow(() -> new IllegalArgumentException("Household not found"));

        if (meterRepository.findByMeterNumber(request.meterNumber()).isPresent()) {
            throw new IllegalArgumentException("Meter number already exists");
        }

        WaterMeter meter = new WaterMeter(
                household,
                request.meterNumber(),
                request.meterType(),
                request.unitOfMeasure(),
                request.installationDate(),
                request.active()
        );

        meter = meterRepository.save(meter);

        return new WaterMeterResponse(
                meter.getId(),
                household.getId(),
                meter.getMeterNumber(),
                meter.getMeterType(),
                meter.getUnitOfMeasure(),
                meter.getInstallationDate(),
                meter.isActive()
        );
    }
}
