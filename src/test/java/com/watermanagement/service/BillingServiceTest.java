package com.watermanagement.service;

import com.watermanagement.dto.BillingCycleRequest;
import com.watermanagement.dto.BulkWaterPurchaseRequest;
import com.watermanagement.dto.InvoiceResponse;
import com.watermanagement.dto.TariffPlanRequest;
import com.watermanagement.dto.TariffPlanResponse;
import com.watermanagement.entity.*;
import com.watermanagement.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BillingServiceTest {

    @Mock
    private BillingCycleRepository billingCycleRepository;
    @Mock
    private InvoiceRepository invoiceRepository;
    @Mock
    private TariffPlanRepository tariffPlanRepository;
    @Mock
    private HouseholdRepository householdRepository;
    @Mock
    private WaterMeterRepository meterRepository;
    @Mock
    private WaterUsageLogRepository usageLogRepository;
    @Mock
    private BulkWaterPurchaseRepository bulkWaterPurchaseRepository;
    @Mock
    private ApartmentRepository apartmentRepository;
    @Mock
    private ResidentRepository residentRepository;
    @Mock
    private EmailService emailService;

    @InjectMocks
    private BillingService billingService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testCreateTariffPlan() {
        Apartment apartment = new Apartment("Apt1", "Addr1", null);
        ReflectionTestUtils.setField(apartment, "id", 1L);
        when(apartmentRepository.findById(1L)).thenReturn(Optional.of(apartment));
        when(tariffPlanRepository.save(any(TariffPlan.class))).thenAnswer(i -> {
            TariffPlan tp = i.getArgument(0);
            ReflectionTestUtils.setField(tp, "id", 5L);
            return tp;
        });

        TariffPlanRequest request = new TariffPlanRequest("Standard Plan", new BigDecimal("1.50"), new BigDecimal("15.00"), new BigDecimal("3.00"));
        TariffPlanResponse response = billingService.createTariffPlan(1L, request);

        assertNotNull(response);
        assertEquals(5L, response.id());
        assertEquals(1L, response.apartmentId());
        assertEquals("Standard Plan", response.name());
        assertEquals(new BigDecimal("1.50"), response.ratePerKl());
        assertEquals(new BigDecimal("15.00"), response.tier1LimitKl());
        assertEquals(new BigDecimal("3.00"), response.tier2RatePerKl());
    }

    @Test
    void testOpenBillingCycle() {
        Apartment apartment = new Apartment("Apt1", "Addr1", null);
        ReflectionTestUtils.setField(apartment, "id", 1L);
        when(apartmentRepository.findById(1L)).thenReturn(Optional.of(apartment));
        when(billingCycleRepository.save(any(BillingCycle.class))).thenAnswer(i -> i.getArguments()[0]);

        BillingCycleRequest request = new BillingCycleRequest("Cycle 1", LocalDate.now(), LocalDate.now().plusDays(30));
        BillingCycle cycle = billingService.openBillingCycle(1L, request);

        assertNotNull(cycle);
        assertEquals("OPEN", cycle.getStatus());
        assertEquals("Cycle 1", cycle.getName());
    }

    @Test
    void testRecordBulkPurchase() {
        Apartment apartment = new Apartment("Apt1", "Addr1", null);
        ReflectionTestUtils.setField(apartment, "id", 1L);
        when(apartmentRepository.findById(1L)).thenReturn(Optional.of(apartment));
        when(bulkWaterPurchaseRepository.save(any(BulkWaterPurchase.class))).thenAnswer(i -> i.getArguments()[0]);

        BulkWaterPurchaseRequest request = new BulkWaterPurchaseRequest(LocalDate.now(), new BigDecimal("100"), new BigDecimal("500"), "TANKER");
        BulkWaterPurchase purchase = billingService.recordBulkPurchase(1L, request);

        assertNotNull(purchase);
        assertEquals("TANKER", purchase.getSourceType());
        assertEquals(new BigDecimal("500"), purchase.getTotalCost());
    }

    @Test
    void testFinalizeBillingCycle() {
        Apartment apartment = new Apartment("Apt1", "Addr1", null);
        ReflectionTestUtils.setField(apartment, "id", 1L);

        BillingCycle cycle = new BillingCycle("Cycle 1", LocalDate.now().minusDays(30), LocalDate.now());
        ReflectionTestUtils.setField(cycle, "id", 10L);
        cycle.setApartment(apartment);
        cycle.setStatus("OPEN");

        when(billingCycleRepository.findById(10L)).thenReturn(Optional.of(cycle));

        TariffPlan tariff = new TariffPlan(apartment, "Plan 1", new BigDecimal("1.0"));
        tariff.setTier1LimitKl(new BigDecimal("10"));
        tariff.setTier2RatePerKl(new BigDecimal("2.0"));
        when(tariffPlanRepository.findFirstByApartmentIdOrderByIdDesc(1L)).thenReturn(Optional.of(tariff));

        Household h1 = new Household(apartment, "101");
        ReflectionTestUtils.setField(h1, "id", 100L);
        ReflectionTestUtils.setField(h1, "areaSqft", new BigDecimal("1000"));

        Household h2 = new Household(apartment, "102");
        ReflectionTestUtils.setField(h2, "id", 101L);
        ReflectionTestUtils.setField(h2, "areaSqft", new BigDecimal("2000"));

        when(householdRepository.findByApartmentId(1L)).thenReturn(List.of(h1, h2));

        BulkWaterPurchase purchase = new BulkWaterPurchase(apartment, LocalDate.now().minusDays(10), new BigDecimal("100"), new BigDecimal("300"), "TANKER");
        when(bulkWaterPurchaseRepository.findByApartmentId(1L)).thenReturn(List.of(purchase));

        // Stub meters
        WaterMeter m1 = new WaterMeter(h1, "M1", "DIGITAL", "KL", java.time.LocalDate.now(), true);
        ReflectionTestUtils.setField(m1, "id", 50L);
        when(meterRepository.findByHouseholdId(100L)).thenReturn(List.of(m1));
        when(meterRepository.findByHouseholdId(101L)).thenReturn(List.of()); // No meter for h2

        // Usage for h1: 15 KL (5 KL over tier 1)
        WaterUsageLog log1 = new WaterUsageLog(m1, LocalDate.now().minusDays(5), new BigDecimal("15"), null);
        when(usageLogRepository.findByMeterIdAndReadingDateBetween(eq(50L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(log1));

        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(i -> {
            Invoice inv = i.getArgument(0);
            ReflectionTestUtils.setField(inv, "id", 99L);
            return inv;
        });

        List<InvoiceResponse> responses = billingService.finalizeBillingCycle(10L);

        assertEquals(2, responses.size());
        
        // Validation for H1
        InvoiceResponse res1 = responses.stream().filter(r -> r.householdId().equals(100L)).findFirst().get();
        // Base charge: 10 * 1.0 + 5 * 2.0 = 20.0
        assertEquals(0, new BigDecimal("20.0").compareTo(res1.baseCharge()));
        // Shared charge: Total bulk cost 300, total area 3000. H1 is 1000 sqft -> 1/3 of 300 = 100
        assertEquals(0, new BigDecimal("100.0").compareTo(res1.sharedAreaCharge()));
        
        // Validation for H2
        InvoiceResponse res2 = responses.stream().filter(r -> r.householdId().equals(101L)).findFirst().get();
        assertEquals(0, BigDecimal.ZERO.compareTo(res2.baseCharge())); // No meter
        assertEquals(0, new BigDecimal("200.0").compareTo(res2.sharedAreaCharge())); // 2000/3000 of 300
    }
}
