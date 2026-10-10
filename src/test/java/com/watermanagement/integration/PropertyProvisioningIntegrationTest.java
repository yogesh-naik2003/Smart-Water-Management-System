package com.watermanagement.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.watermanagement.auth.LoginRequest;
import com.watermanagement.dto.*;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.Resident;
import com.watermanagement.entity.WaterMeter;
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

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PropertyProvisioningIntegrationTest {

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
    private ResidentRepository residentRepository;

    @Autowired
    private WaterMeterRepository waterMeterRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;
    private User adminUser;

    @BeforeEach
    void setup() throws Exception {
        objectMapper.registerModule(new JavaTimeModule());

        // Provision admin user securely via test setup (never via public registration)
        adminUser = userRepository.findByEmail("admin.prop@test.com").orElseGet(() -> {
            User user = new User("Admin Prop", "admin.prop@test.com", passwordEncoder.encode("AdminPass123!"), "ADMIN");
            return userRepository.save(user);
        });

        // Authenticate via real login endpoint to obtain authentic JWT token
        LoginRequest loginRequest = new LoginRequest("admin.prop@test.com", "AdminPass123!");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void testCreateApartmentAndHousehold_Success() throws Exception {
        ApartmentRequest aptRequest = new ApartmentRequest("Ocean Heights", "456 Marine Drive");

        MvcResult aptResult = mockMvc.perform(post("/api/apartments")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(aptRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Ocean Heights"))
                .andReturn();

        ApartmentResponse aptResponse = objectMapper.readValue(aptResult.getResponse().getContentAsString(), ApartmentResponse.class);
        Long apartmentId = aptResponse.id();

        // Verify Apartment in database
        Apartment persistedApt = apartmentRepository.findById(apartmentId).orElse(null);
        assertNotNull(persistedApt);
        assertEquals("Ocean Heights", persistedApt.getName());
        assertEquals(adminUser.getId(), persistedApt.getCreatedBy().getId());

        // Create Household within Apartment
        HouseholdRequest hhRequest = new HouseholdRequest("H-101");
        MvcResult hhResult = mockMvc.perform(post("/api/apartments/" + apartmentId + "/households")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(hhRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.houseNumber").value("H-101"))
                .andExpect(jsonPath("$.apartmentId").value(apartmentId))
                .andReturn();

        HouseholdResponse hhResponse = objectMapper.readValue(hhResult.getResponse().getContentAsString(), HouseholdResponse.class);
        Long householdId = hhResponse.id();

        // Verify Household in database
        Household persistedHh = householdRepository.findById(householdId).orElse(null);
        assertNotNull(persistedHh);
        assertEquals("H-101", persistedHh.getHouseNumber());
        assertEquals(apartmentId, persistedHh.getApartment().getId());
    }

    @Test
    void testCreateHousehold_DuplicateInSameApartment_ReturnsConflict() throws Exception {
        // Create apartment
        ApartmentRequest aptRequest = new ApartmentRequest("Palm Grove", "789 Palm St");
        MvcResult aptResult = mockMvc.perform(post("/api/apartments")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(aptRequest)))
                .andExpect(status().isCreated())
                .andReturn();
        Long aptId = objectMapper.readTree(aptResult.getResponse().getContentAsString()).get("id").asLong();

        // First household "H-201"
        HouseholdRequest hhRequest = new HouseholdRequest("H-201");
        mockMvc.perform(post("/api/apartments/" + aptId + "/households")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(hhRequest)))
                .andExpect(status().isCreated());

        // Second household with SAME house number in same apartment
        mockMvc.perform(post("/api/apartments/" + aptId + "/households")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(hhRequest)))
                .andExpect(status().isConflict());
    }

    @Test
    void testAssignResident_Success_AndProhibitMultipleAssignments() throws Exception {
        // Create apartment & 2 households
        Apartment apt = apartmentRepository.save(new Apartment("Silver Oaks", "12 Birch Ave", adminUser));
        Household hh1 = householdRepository.save(new Household(apt, "SO-101"));
        Household hh2 = householdRepository.save(new Household(apt, "SO-102"));

        // Seed resident user
        User resUser = userRepository.findByEmail("john.resident@test.com").orElseGet(() -> {
            User u = new User("John Resident", "john.resident@test.com", passwordEncoder.encode("Pass123!"), "RESIDENT");
            return userRepository.save(u);
        });

        ResidentRequest req = new ResidentRequest("john.resident@test.com", "9876543210");

        // 1. Assign to hh1: success
        MvcResult assignResult = mockMvc.perform(post("/api/households/" + hh1.getId() + "/residents")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fullName").value("John Resident"))
                .andReturn();

        ResidentResponse resResponse = objectMapper.readValue(assignResult.getResponse().getContentAsString(), ResidentResponse.class);

        // Verify DB persistence and relationship
        Resident persistedResident = residentRepository.findById(resResponse.id()).orElse(null);
        assertNotNull(persistedResident);
        assertEquals(resUser.getId(), persistedResident.getUser().getId());
        assertEquals(hh1.getId(), persistedResident.getHousehold().getId());

        // 2. Prohibit multiple assignments: try assigning same resident user to hh2
        mockMvc.perform(post("/api/households/" + hh2.getId() + "/residents")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isConflict());
    }

    @Test
    void testConfigureWaterMeter_Success_AndEnforceUniqueMeterNumber() throws Exception {
        Apartment apt = apartmentRepository.save(new Apartment("Golden Crest", "99 Gold St", adminUser));
        Household hh = householdRepository.save(new Household(apt, "GC-301"));

        WaterMeterRequest meterReq = new WaterMeterRequest("M-UNIQUE-999", "DIGITAL", "KL", LocalDate.now(), true);

        // 1. First configuration succeeds
        MvcResult mResult = mockMvc.perform(post("/api/households/" + hh.getId() + "/meters")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(meterReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.meterNumber").value("M-UNIQUE-999"))
                .andExpect(jsonPath("$.active").value(true))
                .andReturn();

        WaterMeterResponse mResponse = objectMapper.readValue(mResult.getResponse().getContentAsString(), WaterMeterResponse.class);

        // Verify DB persistence
        WaterMeter persistedMeter = waterMeterRepository.findById(mResponse.id()).orElse(null);
        assertNotNull(persistedMeter);
        assertEquals("M-UNIQUE-999", persistedMeter.getMeterNumber());
        assertEquals(hh.getId(), persistedMeter.getHousehold().getId());

        // 2. Duplicate meter configuration on another household returns Conflict
        Household hhAnother = householdRepository.save(new Household(apt, "GC-302"));
        mockMvc.perform(post("/api/households/" + hhAnother.getId() + "/meters")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(meterReq)))
                .andExpect(status().isConflict());
    }
}
