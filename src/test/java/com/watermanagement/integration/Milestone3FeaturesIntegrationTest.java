package com.watermanagement.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watermanagement.auth.LoginRequest;
import com.watermanagement.dto.BulkWaterPurchaseRequest;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.BillingCycle;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Invoice;
import com.watermanagement.repository.*;
import com.watermanagement.service.EmailService;
import com.watermanagement.service.InvoicePdfService;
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

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class Milestone3FeaturesIntegrationTest {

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
    private InvoicePdfService invoicePdfService;

    @Autowired
    private EmailService emailService;

    private String adminToken;
    private Apartment testApartment;

    @BeforeEach
    void setUp() throws Exception {
        User admin = userRepository.findByEmail("admin.m3@test.com").orElseGet(() -> {
            User u = new User("M3 Admin", "admin.m3@test.com", passwordEncoder.encode("AdminPass123!"), "ADMIN");
            return userRepository.save(u);
        });

        if (testApartment == null) {
            testApartment = apartmentRepository.save(new Apartment("M3 Green Residency", "Sector 9", admin));
        }

        LoginRequest loginRequest = new LoginRequest("admin.m3@test.com", "AdminPass123!");
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        adminToken = root.get("token").asText();
    }

    @Test
    void testBulkWaterPurchaseLifecycle() throws Exception {
        BulkWaterPurchaseRequest request = new BulkWaterPurchaseRequest(
                LocalDate.now(),
                new BigDecimal("60.00"),
                new BigDecimal("900.00"),
                "City Water Tankers"
        );

        // 1. Record bulk purchase
        mockMvc.perform(post("/api/apartments/" + testApartment.getId() + "/bulk-purchases")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sourceType").value("City Water Tankers"))
                .andExpect(jsonPath("$.volumeKl").value(60.00))
                .andExpect(jsonPath("$.totalCost").value(900.00));

        // 2. Fetch bulk purchases
        mockMvc.perform(get("/api/apartments/" + testApartment.getId() + "/bulk-purchases")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    void testPdfInvoiceGeneration() {
        Household household = householdRepository.save(new Household(testApartment, "M3-301-" + System.currentTimeMillis()));
        BillingCycle cycle = billingCycleRepository.save(new BillingCycle("Cycle M3 " + System.currentTimeMillis(), LocalDate.now().minusDays(30), LocalDate.now()));
        cycle.setApartment(testApartment);
        billingCycleRepository.save(cycle);

        Invoice invoice = new Invoice(cycle, household);
        invoice.setMeteredConsumptionKl(new BigDecimal("18.50"));
        invoice.setBaseCharge(new BigDecimal("27.75"));
        invoice.setSharedAreaCharge(new BigDecimal("8.25"));
        invoice.setTotalAmount(new BigDecimal("36.00"));
        invoice = invoiceRepository.save(invoice);

        byte[] pdfBytes = invoicePdfService.generateInvoicePdf(invoice.getId());
        assertNotNull(pdfBytes);
        assertTrue(pdfBytes.length > 0);
        assertTrue(new String(pdfBytes).startsWith("%PDF"));
    }

    @Test
    void testTransactionalEmailMethods() {
        // Verify email service methods execute safely without unhandled exception
        emailService.sendMonthlyBillNotification("resident.m3@test.com", "Alice Smith", "October 2026", new BigDecimal("36.00"), new BigDecimal("18.50"));
        emailService.sendOveruseAlert("resident.m3@test.com", "Alice Smith", new BigDecimal("35.00"), "Exceeded standard threshold");
        emailService.sendAnomalyReportToAdmin("admin.m3@test.com", "M3 Green Residency", "Unit M3-301 flagged for leak");
    }
}
