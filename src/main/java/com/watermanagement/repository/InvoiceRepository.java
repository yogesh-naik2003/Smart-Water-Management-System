package com.watermanagement.repository;

import com.watermanagement.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByBillingCycleId(Long billingCycleId);
    List<Invoice> findByHouseholdId(Long householdId);
}
