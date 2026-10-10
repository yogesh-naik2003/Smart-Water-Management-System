package com.watermanagement.integration;

import com.watermanagement.dto.*;
import com.watermanagement.entity.*;
import com.watermanagement.repository.*;
import com.watermanagement.service.*;
import com.watermanagement.user.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class EndToEndIntegrationTest {

    @Autowired private ApartmentService apartmentService;
    @Autowired private HouseholdService householdService;
    @Autowired private UsageLogService usageLogService;
    @Autowired private BillingService billingService;
    @Autowired private AlertEngineService alertEngineService;

    @Autowired private ApartmentRepository apartmentRepository;
    @Autowired private HouseholdRepository householdRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private WaterUsageLogRepository usageLogRepository;
    @Autowired private AlertRepository alertRepository;
    @Autowired private BillingCycleRepository billingCycleRepository;
    @Autowired private TariffPlanRepository tariffPlanRepository;

    @BeforeEach
    void setUp() {
        // Clean up database before each test
        alertRepository.deleteAll();
        usageLogRepository.deleteAll();
        householdRepository.deleteAll();
        tariffPlanRepository.deleteAll();
        billingCycleRepository.deleteAll();
        apartmentRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void testFullWaterManagementWorkflow() {
        // 1. Create User
        User adminUser = new User("admin@test.com", "password", "Admin User", Role.ADMIN);
        userRepository.save(adminUser);

        // 2. Create Apartment
        ApartmentRequest aptRequest = new ApartmentRequest("Test Tower", "123 Main St", 100);
        ApartmentResponse aptResponse = apartmentService.createApartment(aptRequest, "admin@test.com");
        assertThat(aptResponse.id()).isNotNull();

        // 3. Create Tariff Plan
        Apartment apt = apartmentRepository.findById(aptResponse.id()).get();
        TariffPlan tariff = new TariffPlan(apt, new BigDecimal("1.50"), new BigDecimal("2.50"), new BigDecimal("4.00"), new BigDecimal("15"), new BigDecimal("30"));
        tariffPlanRepository.save(tariff);

        // 4. Create Household
        HouseholdRequest hhRequest = new HouseholdRequest("101", 3, new BigDecimal("1200"));
        HouseholdResponse hhResponse = householdService.createHousehold(aptResponse.id(), hhRequest);
        assertThat(hhResponse.id()).isNotNull();

        // 5. Create Meter and Logs manually for testing
        Household household = householdRepository.findById(hhResponse.id()).get();
        WaterMeter meter = new WaterMeter(household, "MTR-001");
        household.getWaterMeters().add(meter);
        householdRepository.save(household);

        WaterUsageLog log1 = new WaterUsageLog(meter, LocalDate.now().minusDays(1), new BigDecimal("100"), new BigDecimal("100"));
        WaterUsageLog log2 = new WaterUsageLog(meter, LocalDate.now(), new BigDecimal("250"), new BigDecimal("150")); // High usage
        usageLogRepository.saveAll(List.of(log1, log2));

        // 6. Run Alert Engine
        alertEngineService.checkOveruseAlerts();
        List<Alert> alerts = alertRepository.findAll();
        assertThat(alerts).hasSize(1);
        assertThat(alerts.get(0).getAlertType()).isEqualTo("OVERUSE");

        // 7. Run Billing Engine
        BillingCycleRequest cycleReq = new BillingCycleRequest("Oct 2026", LocalDate.now().minusDays(30), LocalDate.now());
        BillingCycle cycle = billingService.openBillingCycle(apt.getId(), cycleReq);

        List<InvoiceResponse> invoices = billingService.finalizeBillingCycle(cycle.getId());
        assertThat(invoices).hasSize(1);
        assertThat(invoices.get(0).totalAmount()).isGreaterThan(BigDecimal.ZERO);
    }
}
