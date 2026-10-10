package com.watermanagement.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.watermanagement.auth.LoginRequest;
import com.watermanagement.dto.WaterUsageLogRequest;
import com.watermanagement.dto.WaterUsageLogResponse;
import com.watermanagement.entity.Alert;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.*;
import com.watermanagement.service.AlertEngineService;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class UsageAndAlertIntegrationTest {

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
    private AlertRepository alertRepository;

    @Autowired
    private AlertEngineService alertEngineService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;
    private User adminUser;

    @BeforeEach
    void setup() throws Exception {
        objectMapper.registerModule(new JavaTimeModule());

        // Provision admin user securely for test execution
        adminUser = userRepository.findByEmail("admin.usage@test.com").orElseGet(() -> {
            User u = new User("Admin Usage", "admin.usage@test.com", passwordEncoder.encode("AdminPass123!"), "ADMIN");
            return userRepository.save(u);
        });

        // Authenticate to obtain real JWT
        LoginRequest loginRequest = new LoginRequest("admin.usage@test.com", "AdminPass123!");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void testRecordUsage_Success_AndEnforceDuplicateDateConstraint() throws Exception {
        Apartment apt = apartmentRepository.save(new Apartment("Usage Apt 1", "101 Water St", adminUser));
        Household hh = householdRepository.save(new Household(apt, "U-101"));
        WaterMeter meter = waterMeterRepository.save(new WaterMeter(hh, "M-USAGE-001", "DIGITAL", "KL", LocalDate.now(), true));

        LocalDate readingDate = LocalDate.now().minusDays(3);
        WaterUsageLogRequest request = new WaterUsageLogRequest(meter.getId(), readingDate, new BigDecimal("12.50"));

        // 1. Initial recording succeeds
        MvcResult result = mockMvc.perform(post("/api/usage-logs")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.meterId").value(meter.getId()))
                .andExpect(jsonPath("$.status").value("RECORDED"))
                .andReturn();

        WaterUsageLogResponse response = objectMapper.readValue(result.getResponse().getContentAsString(), WaterUsageLogResponse.class);

        // Verify in DB
        WaterUsageLog persisted = waterUsageLogRepository.findById(response.id()).orElse(null);
        assertNotNull(persisted);
        assertEquals(meter.getId(), persisted.getMeter().getId());
        assertEquals(readingDate, persisted.getReadingDate());
        assertEquals(0, new BigDecimal("12.50").compareTo(persisted.getMeterReadingKl()));

        // 2. Duplicate entry for same meter and date returns Conflict
        mockMvc.perform(post("/api/usage-logs")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict());
    }

    @Test
    void testRecordUsage_NegativeReading_RejectedWithBadRequest() throws Exception {
        Apartment apt = apartmentRepository.save(new Apartment("Usage Apt Neg", "102 Water St", adminUser));
        Household hh = householdRepository.save(new Household(apt, "U-NEG"));
        WaterMeter meter = waterMeterRepository.save(new WaterMeter(hh, "M-NEG-001", "DIGITAL", "KL", LocalDate.now(), true));

        // Negative reading violates @PositiveOrZero
        WaterUsageLogRequest request = new WaterUsageLogRequest(meter.getId(), LocalDate.now(), new BigDecimal("-5.00"));

        mockMvc.perform(post("/api/usage-logs")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.validationErrors.meterReadingKl").exists());
    }

    @Test
    void testRecordUsage_DecreasingReading_BehaviorCheck() throws Exception {
        // Inspect behavior: does system accept or reject decreasing readings?
        Apartment apt = apartmentRepository.save(new Apartment("Usage Apt Dec", "103 Water St", adminUser));
        Household hh = householdRepository.save(new Household(apt, "U-DEC"));
        WaterMeter meter = waterMeterRepository.save(new WaterMeter(hh, "M-DEC-001", "DIGITAL", "KL", LocalDate.now(), true));

        LocalDate day1 = LocalDate.now().minusDays(10);
        LocalDate day2 = LocalDate.now().minusDays(9);

        // Day 1 reading = 100.00
        mockMvc.perform(post("/api/usage-logs")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new WaterUsageLogRequest(meter.getId(), day1, new BigDecimal("100.00")))))
                .andExpect(status().isCreated());

        // Day 2 reading = 80.00 (lower than Day 1)
        // Verified: The existing service does not enforce monotonic increases, so it succeeds as a discrete daily log entry
        mockMvc.perform(post("/api/usage-logs")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new WaterUsageLogRequest(meter.getId(), day2, new BigDecimal("80.00")))))
                .andExpect(status().isCreated());
    }

    @Test
    void testUploadCsv_ValidDuplicateAndInvalidRows() throws Exception {
        Apartment apt = apartmentRepository.save(new Apartment("CSV Apt", "200 Cloud St", adminUser));
        Household hh = householdRepository.save(new Household(apt, "CSV-101"));
        WaterMeter meter = waterMeterRepository.save(new WaterMeter(hh, "M-CSV-001", "DIGITAL", "KL", LocalDate.now(), true));

        Long meterId = meter.getId();
        LocalDate validDate = LocalDate.now().minusDays(15);
        LocalDate negDate = LocalDate.now().minusDays(14);

        // CSV content with 4 rows: 1 valid, 1 duplicate of valid, 1 negative reading, 1 corrupt format
        String csvContent = "meter_id,reading_date,meter_reading_kl\n" +
                meterId + "," + validDate + ",15.50\n" +
                meterId + "," + validDate + ",15.50\n" +
                meterId + "," + negDate + ",-5.00\n" +
                "corrupt_row_without_enough_columns\n";

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "readings.csv",
                "text/csv",
                csvContent.getBytes()
        );

        MvcResult result = mockMvc.perform(multipart("/api/usage-logs/upload")
                .file(file)
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();

        String json = result.getResponse().getContentAsString();
        Map<?, ?> resultMap = objectMapper.readValue(json, Map.class);

        assertEquals(4, resultMap.get("totalRows"));
        assertEquals(1, resultMap.get("successfulRows"));
        assertEquals(3, resultMap.get("failedRows"));

        List<?> errors = (List<?>) resultMap.get("errors");
        assertNotNull(errors);
        assertEquals(3, errors.size());

        // Verify valid row persisted in DB
        assertTrue(waterUsageLogRepository.findByMeterIdAndReadingDate(meterId, validDate).isPresent());
    }

    @Test
    void testAnomalyDetection_HighUsageAndPotentialLeakAndNegativeScenario() {
        // Set up apartment with 3 distinct households to test:
        // HH1: HIGH_USAGE only
        // HH2: POTENTIAL_LEAK only
        // HH3: Normal usage (no alert created)
        Apartment apt = apartmentRepository.save(new Apartment("Alert Test Apt", "300 Alert Blvd", adminUser));

        Household hh1 = householdRepository.save(new Household(apt, "ALERT-HIGH"));
        WaterMeter meter1 = waterMeterRepository.save(new WaterMeter(hh1, "M-ALERT-001", "DIGITAL", "KL", LocalDate.now(), true));

        Household hh2 = householdRepository.save(new Household(apt, "ALERT-LEAK"));
        WaterMeter meter2 = waterMeterRepository.save(new WaterMeter(hh2, "M-ALERT-002", "DIGITAL", "KL", LocalDate.now(), true));

        Household hh3 = householdRepository.save(new Household(apt, "ALERT-NORM"));
        WaterMeter meter3 = waterMeterRepository.save(new WaterMeter(hh3, "M-ALERT-003", "DIGITAL", "KL", LocalDate.now(), true));

        LocalDate yesterday = LocalDate.now().minusDays(1);

        // 1. Seed HH1: Yesterday reading = 35.00 KL (> 30.00 static threshold, count < 7)
        waterUsageLogRepository.save(new WaterUsageLog(meter1, yesterday, new BigDecimal("35.00"), adminUser));

        // 2. Seed HH2: 7 logs. Days -7 to -2 at 4.00 KL, and Yesterday at 16.00 KL
        // (Mean = 5.71, StdDev = 4.20, 2-sigma = 14.11. 16.00 > 14.11 and <= 30.00 static threshold)
        for (int i = 7; i >= 2; i--) {
            waterUsageLogRepository.save(new WaterUsageLog(meter2, yesterday.minusDays(i - 1), new BigDecimal("4.00"), adminUser));
        }
        waterUsageLogRepository.save(new WaterUsageLog(meter2, yesterday, new BigDecimal("16.00"), adminUser));

        // 3. Seed HH3: 7 logs all at 5.00 KL (Completely normal baseline)
        for (int i = 7; i >= 1; i--) {
            waterUsageLogRepository.save(new WaterUsageLog(meter3, yesterday.minusDays(i - 1), new BigDecimal("5.00"), adminUser));
        }

        // Run anomaly detection via the Spring-managed service
        alertEngineService.runAnomalyDetection();

        // Verify HH1 alerts
        List<Alert> hh1Alerts = alertRepository.findByHouseholdId(hh1.getId());
        assertEquals(1, hh1Alerts.size());
        Alert highAlert = hh1Alerts.get(0);
        assertEquals("HIGH_USAGE", highAlert.getAlertType());
        assertEquals(hh1.getId(), highAlert.getHousehold().getId());
        assertEquals(apt.getId(), highAlert.getApartment().getId());
        assertFalse(highAlert.isResolved());

        // Verify HH2 alerts
        List<Alert> hh2Alerts = alertRepository.findByHouseholdId(hh2.getId());
        assertEquals(1, hh2Alerts.size());
        Alert leakAlert = hh2Alerts.get(0);
        assertEquals("POTENTIAL_LEAK", leakAlert.getAlertType());
        assertEquals(hh2.getId(), leakAlert.getHousehold().getId());
        assertEquals(apt.getId(), leakAlert.getApartment().getId());
        assertFalse(leakAlert.isResolved());

        // Verify HH3 alerts (Negative case: no anomaly triggered)
        List<Alert> hh3Alerts = alertRepository.findByHouseholdId(hh3.getId());
        assertTrue(hh3Alerts.isEmpty(), "Household with normal usage must not trigger any alerts");

        // Verify idempotency / repeated runs behavior
        // Existing implementation creates a new alert record on each run without de-duplicating
        alertEngineService.runAnomalyDetection();
        List<Alert> hh1RepeatedAlerts = alertRepository.findByHouseholdId(hh1.getId());
        assertEquals(2, hh1RepeatedAlerts.size(), "Existing implementation persists an alert on each run");
    }
}
