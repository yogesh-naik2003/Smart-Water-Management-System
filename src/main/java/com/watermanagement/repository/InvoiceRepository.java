package com.watermanagement.repository;

import com.watermanagement.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByBillingCycleId(Long billingCycleId);
    List<Invoice> findByHouseholdId(Long householdId);

    @Query("SELECT i FROM Invoice i LEFT JOIN FETCH i.household h LEFT JOIN FETCH h.apartment a LEFT JOIN FETCH i.billingCycle bc ORDER BY i.id DESC")
    List<Invoice> findAllWithDetails();
}
