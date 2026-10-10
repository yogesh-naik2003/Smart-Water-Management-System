package com.watermanagement.integration;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.watermanagement.auth.LoginRequest;
import com.watermanagement.dto.*;
import com.watermanagement.entity.*;
import com.watermanagement.repository.*;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class BillingLifecycleIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApartmentRepository apartmentRepository;

    @Autowired
    private HouseholdRepository householdRepository;

    @Autowired
    private WaterMeterRepository waterMeterRepository;

    @Autowired
    private WaterUsageLogRepository waterUsageLogRepository;

    @Autowired
    private TariffPlanRepository tariffPlanRepository;

    @Autowired
    private BillingCycleRepository billingCycleRepository;

    @Autowired
    private BulkWaterPurchaseRepository bulkWaterPurchaseRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;
    private User adminUser;

    @BeforeEach
    void setup() throws Exception {
        objectMapper.registerModule(new JavaTimeModule());

        // Provision admin user securely via test setup
        adminUser = userRepository.findByEmail("admin.billing@test.com").orElseGet(() -> {
            User u = new User("Admin Billing", "admin.billing@test.com", passwordEncoder.encode("AdminPass123!"), "ADMIN");
            return userRepository.save(u);
        });

        // Authenticate via real login endpoint to obtain authentic JWT token
        LoginRequest loginRequest = new LoginRequest("admin.billing@test.com", "AdminPass123!");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void testCreateTariffPlan_Success_AndAuthorizationEnforcement() throws Exception {
        Apartment apt = apartmentRepository.save(new Apartment("Tariff Test Apt", "123 Tariff Way", adminUser));

        TariffPlanRequest request = new TariffPlanRequest(
                "Residential Tiered",
                new BigDecimal("1.50"),
                new BigDecimal("12.00"),
                new BigDecimal("3.00")
        );

        // 1. Unauthenticated request must be blocked
        int unauthStatus = mockMvc.perform(post("/api/apartments/" + apt.getId() + "/tariff-plans")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andReturn()
                .getResponse()
                .getStatus();
        assertTrue(unauthStatus == 401 || unauthStatus == 403, "Unauthenticated request must be blocked");

        // 2. Authenticated creation succeeds
        MvcResult result = mockMvc.perform(post("/api/apartments/" + apt.getId() + "/tariff-plans")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.apartmentId").value(apt.getId()))
                .andExpect(jsonPath("$.name").value("Residential Tiered"))
                .andReturn();

        TariffPlanResponse response = objectMapper.readValue(result.getResponse().getContentAsString(), TariffPlanResponse.class);

        // 3. Verify database persistence
        TariffPlan persisted = tariffPlanRepository.findById(response.id()).orElse(null);
        assertNotNull(persisted);
        assertEquals(apt.getId(), persisted.getApartment().getId());
        assertEquals(0, new BigDecimal("1.50").compareTo(persisted.getRatePerKl()));
        assertEquals(0, new BigDecimal("12.00").compareTo(persisted.getTier1LimitKl()));
        assertEquals(0, new BigDecimal("3.00").compareTo(persisted.getTier2RatePerKl()));
    }

    @Test
    void testCreateTariffPlan_NegativeScenarios_MissingApartmentAndInvalidInput() throws Exception {
        // Invalid input: blank name, negative rate
        TariffPlanRequest invalidReq = new TariffPlanRequest("", new BigDecimal("-2.00"), null, null);
        mockMvc.perform(post("/api/apartments/1/tariff-plans")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        // Nonexistent apartment
        TariffPlanRequest validReq = new TariffPlanRequest("Standard", new BigDecimal("1.00"), null, null);
        mockMvc.perform(post("/api/apartments/999999/tariff-plans")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validReq)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void testEndToEndBillingLifecycle_CalculationVerificationAndPersistence() throws Exception {
        // Step 1: Provision Apartment with 2 Households of known areas
        Apartment apt = apartmentRepository.save(new Apartment("Emerald Heights", "500 Green Ave", adminUser));

        Household hh1 = new Household(apt, "EH-101");
        hh1.setAreaSqft(new BigDecimal("1000.00"));
        final Household savedHh1 = householdRepository.save(hh1);

        Household hh2 = new Household(apt, "EH-102");
        hh2.setAreaSqft(new BigDecimal("2000.00"));
        final Household savedHh2 = householdRepository.save(hh2);

        // Configure meters
        WaterMeter meter1 = waterMeterRepository.save(new WaterMeter(savedHh1, "WM-EH-001", "DIGITAL", "KL", LocalDate.now(), true));
        WaterMeter meter2 = waterMeterRepository.save(new WaterMeter(savedHh2, "WM-EH-002", "DIGITAL", "KL", LocalDate.now(), true));

        // Step 2: Configure Tariff Plan via API
        TariffPlanRequest tariffReq = new TariffPlanRequest("EH Tiered", new BigDecimal("1.50"), new BigDecimal("10.00"), new BigDecimal("3.00"));
        mockMvc.perform(post("/api/apartments/" + apt.getId() + "/tariff-plans")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(tariffReq)))
                .andExpect(status().isCreated());

        // Step 3: Open Billing Cycle via API
        LocalDate cycleStart = LocalDate.now().minusDays(20);
        LocalDate cycleEnd = LocalDate.now().minusDays(1);
        BillingCycleRequest cycleReq = new BillingCycleRequest("September Billing", cycleStart, cycleEnd);

        MvcResult cycleResult = mockMvc.perform(post("/api/apartments/" + apt.getId() + "/billing-cycles")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(cycleReq)))
                .andExpect(status().isCreated())
                .andReturn();

        BillingCycle cycleResponse = objectMapper.readValue(cycleResult.getResponse().getContentAsString(), BillingCycle.class);
        Long cycleId = cycleResponse.getId();

        // Step 4: Record Bulk Water Purchase within cycle dates via API
        BulkWaterPurchaseRequest bulkReq = new BulkWaterPurchaseRequest(
                LocalDate.now().minusDays(10),
                new BigDecimal("100.00"),
                new BigDecimal("600.00"),
                "TANKER"
        );
        mockMvc.perform(post("/api/apartments/" + apt.getId() + "/bulk-purchases")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(bulkReq)))
                .andExpect(status().isCreated());

        // Step 5: Record usage logs within cycle dates via API
        // Household 1: Day -15 = 10.00 KL, Day -5 = 5.00 KL -> Total consumption = 15.00 KL
        mockMvc.perform(post("/api/usage-logs")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new WaterUsageLogRequest(meter1.getId(), LocalDate.now().minusDays(15), new BigDecimal("10.00")))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/usage-logs")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new WaterUsageLogRequest(meter1.getId(), LocalDate.now().minusDays(5), new BigDecimal("5.00")))))
                .andExpect(status().isCreated());

        // Household 2: 0 usage logs (0.00 KL)

        // Step 6: Finalize Billing Cycle via API
        MvcResult finalizeResult = mockMvc.perform(post("/api/apartments/" + apt.getId() + "/billing-cycles/" + cycleId + "/finalize")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();

        List<InvoiceResponse> invoices = objectMapper.readValue(
                finalizeResult.getResponse().getContentAsString(),
                new TypeReference<List<InvoiceResponse>>() {}
        );

        assertEquals(2, invoices.size());

        // Step 7: Verify Detailed Calculations
        // Expected Household 1:
        // - Consumption: 15.00 KL (sum of logged readings)
        // - Tier 1: 10.00 * 1.50 = 15.00
        // - Tier 2: (15.00 - 10.00) * 3.00 = 15.00
        // - Base charge: 15.00 + 15.00 = 30.00
        // - Shared charge: 600.00 * (1000.00 / 3000.00) = 200.00
        // - Total amount: 30.00 + 200.00 = 230.00
        InvoiceResponse inv1 = invoices.stream().filter(i -> i.householdId().equals(savedHh1.getId())).findFirst().orElseThrow();
        assertEquals(0, new BigDecimal("15.00").compareTo(inv1.meteredConsumptionKl()));
        assertEquals(0, new BigDecimal("30.00").compareTo(inv1.baseCharge()));
        assertEquals(0, new BigDecimal("200.00").compareTo(inv1.sharedAreaCharge()));
        assertEquals(0, new BigDecimal("230.00").compareTo(inv1.totalAmount()));

        // Expected Household 2:
        // - Consumption: 0.00 KL
        // - Base charge: 0.00
        // - Shared charge: 600.00 * (2000.00 / 3000.00) = 400.00
        // - Total amount: 400.00
        InvoiceResponse inv2 = invoices.stream().filter(i -> i.householdId().equals(savedHh2.getId())).findFirst().orElseThrow();
        assertEquals(0, BigDecimal.ZERO.compareTo(inv2.meteredConsumptionKl()));
        assertEquals(0, BigDecimal.ZERO.compareTo(inv2.baseCharge()));
        assertEquals(0, new BigDecimal("400.00").compareTo(inv2.sharedAreaCharge()));
        assertEquals(0, new BigDecimal("400.00").compareTo(inv2.totalAmount()));

        // Total shared charges across all households equals total bulk cost
        BigDecimal totalShared = inv1.sharedAreaCharge().add(inv2.sharedAreaCharge());
        assertEquals(0, new BigDecimal("600.00").compareTo(totalShared));

        // Step 8: Verify Database Persistence
        BillingCycle updatedCycle = billingCycleRepository.findById(cycleId).orElseThrow();
        assertEquals("FINALIZED", updatedCycle.getStatus());

        List<Invoice> persistedInvoices = invoiceRepository.findByBillingCycleId(cycleId);
        assertEquals(2, persistedInvoices.size());

        // Step 9: Invalid Transition: Cannot re-finalize an already finalized cycle
        mockMvc.perform(post("/api/apartments/" + apt.getId() + "/billing-cycles/" + cycleId + "/finalize")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void testFinalizeBillingCycle_BelongingToAnotherApartment_Rejected() throws Exception {
        Apartment apt1 = apartmentRepository.save(new Apartment("Apt One", "111 First St", adminUser));
        Apartment apt2 = apartmentRepository.save(new Apartment("Apt Two", "222 Second St", adminUser));

        tariffPlanRepository.save(new TariffPlan(apt1, "Plan 1", new BigDecimal("1.00")));

        // Open cycle on Apartment 1
        BillingCycle cycleApt1 = new BillingCycle("Cycle Apt1", LocalDate.now().minusDays(10), LocalDate.now());
        cycleApt1.setApartment(apt1);
        cycleApt1.setStatus("OPEN");
        cycleApt1 = billingCycleRepository.save(cycleApt1);

        // Attempt finalizing Apartment 1's cycle using Apartment 2's URL
        mockMvc.perform(post("/api/apartments/" + apt2.getId() + "/billing-cycles/" + cycleApt1.getId() + "/finalize")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Billing Cycle does not belong to the specified apartment"));
    }
}
