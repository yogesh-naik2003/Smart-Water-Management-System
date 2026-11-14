package com.watermanagement.repository;

import com.watermanagement.entity.WaterUsageLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WaterUsageLogRepository extends JpaRepository<WaterUsageLog, Long> {
    List<WaterUsageLog> findByMeterId(Long meterId);
    List<WaterUsageLog> findByMeterIdAndReadingDateBetween(Long meterId, LocalDate startDate, LocalDate endDate);
    Optional<WaterUsageLog> findByMeterIdAndReadingDate(Long meterId, LocalDate readingDate);

    @Query("SELECT l FROM WaterUsageLog l LEFT JOIN FETCH l.meter m LEFT JOIN FETCH m.household h LEFT JOIN FETCH h.apartment a ORDER BY l.readingDate DESC, l.id DESC")
    List<WaterUsageLog> findAllWithDetails();
}
