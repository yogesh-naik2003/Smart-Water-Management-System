package com.watermanagement.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watermanagement.auth.LoginRequest;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.BillingCycle;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Invoice;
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
import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class Milestone2EndpointsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ApartmentRepository apartmentRepository;

    @Autowired
    private HouseholdRepository householdRepository;

    @Autowired
    private BillingCycleRepository billingCycleRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private SystemSettingRepository systemSettingRepository;

    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        userRepository.findByEmail("admin.m2@test.com").ifPresent(userRepository::delete);

        User admin = new User("M2 Admin", "admin.m2@test.com", passwordEncoder.encode("AdminPass123!"), "ADMIN");
        userRepository.save(admin);

        LoginRequest loginRequest = new LoginRequest("admin.m2@test.com", "AdminPass123!");
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        adminToken = root.get("token").asText();
    }

    @Test
    void testGetDashboard_PublicSuccess() throws Exception {
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApartments").isNumber())
                .andExpect(jsonPath("$.totalHouseholds").isNumber())
                .andExpect(jsonPath("$.activeAlerts").isNumber());
    }

    @Test
    void testSettingsLifecycle_Success() throws Exception {
        // 1. Get default settings
        mockMvc.perform(get("/api/settings")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.apartmentName").exists());

        // 2. Post new settings
        Map<String, String> updatePayload = new HashMap<>();
        updatePayload.put("apartmentName", "AquaTrack Tower Alpha");
        updatePayload.put("adminEmail", "facility@aquatrack.com");

        mockMvc.perform(post("/api/settings")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatePayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.apartmentName").value("AquaTrack Tower Alpha"))
                .andExpect(jsonPath("$.adminEmail").value("facility@aquatrack.com"));
    }

    @Test
    void testMonthlyReport_Success() throws Exception {
        mockMvc.perform(get("/api/reports/monthly-consumption")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void testBillingCyclesAndInvoices_Success() throws Exception {
        User admin = userRepository.findByEmail("admin.m2@test.com").orElseThrow();
        Apartment apt = apartmentRepository.save(new Apartment("M2 Heights", "Block 4", admin));
        Household household = householdRepository.save(new Household(apt, "B-202"));

        BillingCycle cycle = new BillingCycle("October 2026", LocalDate.now().minusDays(30), LocalDate.now());
        cycle.setApartment(apt);
        cycle = billingCycleRepository.save(cycle);

        Invoice invoice = new Invoice(cycle, household);
        invoice.setMeteredConsumptionKl(new BigDecimal("45.50"));
        invoice.setTotalAmount(new BigDecimal("910.00"));
        invoice = invoiceRepository.save(invoice);

        // Test GET /api/billing-cycles
        mockMvc.perform(get("/api/billing-cycles")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Test GET /api/invoices
        mockMvc.perform(get("/api/invoices")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());

        // Test GET /api/invoices/{id}/pdf
        mockMvc.perform(get("/api/invoices/" + invoice.getId() + "/pdf")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF));
    }
}
