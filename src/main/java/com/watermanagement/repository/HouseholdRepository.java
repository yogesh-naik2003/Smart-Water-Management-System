package com.watermanagement.repository;

import com.watermanagement.entity.Household;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HouseholdRepository extends JpaRepository<Household, Long> {
    List<Household> findByApartmentId(Long apartmentId);
    java.util.Optional<Household> findByApartmentIdAndHouseNumber(Long apartmentId, String houseNumber);

    @Query("SELECT h FROM Household h LEFT JOIN FETCH h.apartment a ORDER BY h.id ASC")
    List<Household> findAllWithApartment();
}
