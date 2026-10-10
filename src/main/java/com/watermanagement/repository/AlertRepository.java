package com.watermanagement.repository;

import com.watermanagement.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByHouseholdId(Long householdId);
    List<Alert> findByApartmentId(Long apartmentId);
}
