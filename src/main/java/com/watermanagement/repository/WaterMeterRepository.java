package com.watermanagement.repository;

import com.watermanagement.entity.WaterMeter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WaterMeterRepository extends JpaRepository<WaterMeter, Long> {
    List<WaterMeter> findByHouseholdId(Long householdId);
    Optional<WaterMeter> findByMeterNumber(String meterNumber);
}
