package com.watermanagement.repository;

import com.watermanagement.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByHouseholdId(Long householdId);
    List<Alert> findByApartmentId(Long apartmentId);
    long countByResolvedFalse();

    @Query("SELECT a FROM Alert a LEFT JOIN FETCH a.household h LEFT JOIN FETCH a.apartment apt ORDER BY a.id DESC")
    List<Alert> findAllWithDetails();
}
