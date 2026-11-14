package com.watermanagement.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watermanagement.auth.LoginRequest;
import com.watermanagement.auth.RegisterRequest;
import com.watermanagement.dto.BulkWaterPurchaseRequest;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.BillingCycle;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Invoice;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.repository.BillingCycleRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.InvoiceRepository;
import com.watermanagement.service.EmailService;
import com.watermanagement.service.InvoicePdfService;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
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
class Milestone4EndToEndIntegrationTest {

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
        String adminEmail = "m4admin@aquatrack.com";
        User adminUser = userRepository.findByEmail(adminEmail).orElseGet(() -> {
            User u = new User("M4 System Admin", adminEmail, passwordEncoder.encode("Password123!"), "ADMIN");
            return userRepository.save(u);
        });

        testApartment = apartmentRepository.findAll().stream().findFirst().orElseGet(() -> {
            Apartment apt = new Apartment("E2E Test Residencies", "42 Smart Water Highway", adminUser);
            return apartmentRepository.save(apt);
        });

        LoginRequest loginRequest = new LoginRequest(adminEmail, "Password123!");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode jsonNode = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        adminToken = jsonNode.get("token").asText();
    }

    @Test
    @DisplayName("Verify OpenAPI 3 Docs & Swagger Endpoints are Active")
    void testOpenApiDocumentationEndpoints() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openapi").exists())
                .andExpect(jsonPath("$.info.title").value("Smart Water Usage Monitoring & Automated Billing Management Platform"));

        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Verify End-to-End User Registration & Token Flow")
    void testEndToEndUserRegistrationAndAuth() throws Exception {
        String uniqueEmail = "resident_m4_" + System.currentTimeMillis() + "@aquatrack.com";
        RegisterRequest registerRequest = new RegisterRequest("New Resident", uniqueEmail, "Password123!");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(uniqueEmail))
                .andExpect(jsonPath("$.role").value("RESIDENT"));

        LoginRequest loginRequest = new LoginRequest(uniqueEmail, "Password123!");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists());
    }

    @Test
    @DisplayName("Verify Full Lifecycle: Bulk Tanker Procurement -> PDFBox Invoice -> Email Notification")
    void testFullBillingAndPdfEmailLifecycle() throws Exception {
        // 1. Log Bulk Water Purchase
        BulkWaterPurchaseRequest purchaseReq = new BulkWaterPurchaseRequest(
                LocalDate.now(),
                new BigDecimal("60.00"),
                new BigDecimal("1200.00"),
                "City Water Tankers"
        );

        mockMvc.perform(post("/api/apartments/" + testApartment.getId() + "/bulk-purchases")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(purchaseReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sourceType").value("City Water Tankers"))
                .andExpect(jsonPath("$.volumeKl").value(60.00));

        // 2. Fetch existing or create household & invoice
        Household household = householdRepository.findByApartmentId(testApartment.getId()).stream().findFirst().orElseGet(() -> {
            Household h = new Household(testApartment, "M4-101-" + System.currentTimeMillis());
            return householdRepository.save(h);
        });

        BillingCycle cycle = new BillingCycle("E2E Test Cycle " + System.currentTimeMillis(), LocalDate.now().minusDays(30), LocalDate.now());
        cycle.setApartment(testApartment);
        BillingCycle savedCycle = billingCycleRepository.save(cycle);

        Invoice inv = new Invoice(savedCycle, household);
        inv.setMeteredConsumptionKl(new BigDecimal("14.50"));
        inv.setBaseCharge(new BigDecimal("21.75"));
        inv.setAdjustments(BigDecimal.ZERO);
        inv.setTotalAmount(new BigDecimal("30.00"));
        Invoice savedInv = invoiceRepository.save(inv);

        // 3. Test PDF Invoice Byte Stream Generation
        byte[] pdfBytes = invoicePdfService.generateInvoicePdf(savedInv.getId());
        assertNotNull(pdfBytes);
        assertTrue(pdfBytes.length > 500, "PDF bytes should be non-trivial");
        String pdfHeader = new String(pdfBytes, 0, Math.min(pdfBytes.length, 5));
        assertTrue(pdfHeader.startsWith("%PDF"), "Output must be valid PDF format starting with %PDF");

        // 4. Test Transactional Email Services
        emailService.sendMonthlyBillNotification("resident@aquatrack.com", "John Resident", savedCycle.getName(), new BigDecimal("30.00"), new BigDecimal("14.50"));
        emailService.sendOveruseAlert("resident@aquatrack.com", "John Resident", new BigDecimal("24.50"), "Exceeded normal monthly consumption");
        emailService.sendAnomalyReportToAdmin("admin@aquatrack.com", testApartment.getName(), "Household M4-101 exceeded 2-sigma baseline threshold");
    }
}
