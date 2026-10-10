package com.watermanagement.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watermanagement.auth.LoginRequest;
import com.watermanagement.auth.RegisterRequest;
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

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setup() {
        // Clean up test-specific users if present to ensure test isolation
        userRepository.findByEmail("resident.auth@test.com").ifPresent(userRepository::delete);
        userRepository.findByEmail("admin.auth@test.com").ifPresent(userRepository::delete);
        userRepository.findByEmail("hacker.auth@test.com").ifPresent(userRepository::delete);
    }

    @Test
    void testRegisterResident_Success() throws Exception {
        RegisterRequest request = new RegisterRequest("Resident Auth", "resident.auth@test.com", "Password123!");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.email").value("resident.auth@test.com"))
                .andExpect(jsonPath("$.role").value("RESIDENT"));

        User persistedUser = userRepository.findByEmail("resident.auth@test.com").orElse(null);
        assertNotNull(persistedUser);
        assertEquals("RESIDENT", persistedUser.getRole());
        assertTrue(passwordEncoder.matches("Password123!", persistedUser.getPasswordHash()));
    }

    @Test
    void testPublicRegistration_CannotCreateAdminAccount() throws Exception {
        // Attempt sending a JSON payload that tries to inject an ADMIN role
        String maliciousPayload = """
            {
                "fullName": "Hacker User",
                "email": "hacker.auth@test.com",
                "password": "Password123!",
                "role": "ADMIN"
            }
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(maliciousPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("RESIDENT")); // Must remain RESIDENT

        User persisted = userRepository.findByEmail("hacker.auth@test.com").orElse(null);
        assertNotNull(persisted);
        assertEquals("RESIDENT", persisted.getRole(), "Public registration must never assign ADMIN role");
    }

    @Test
    void testLogin_ValidCredentials_ReturnsJwtToken() throws Exception {
        // Pre-seed user
        User user = new User("Auth Login User", "resident.auth@test.com", passwordEncoder.encode("Secret123!"), "RESIDENT");
        userRepository.save(user);

        LoginRequest loginRequest = new LoginRequest("resident.auth@test.com", "Secret123!");

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.email").value("resident.auth@test.com"))
                .andExpect(jsonPath("$.role").value("RESIDENT"))
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        JsonNode jsonNode = objectMapper.readTree(responseBody);
        String token = jsonNode.get("token").asText();
        assertNotNull(token);
        assertFalse(token.isBlank());
    }

    @Test
    void testLogin_InvalidCredentials_ReturnsUnauthorized() throws Exception {
        User user = new User("Auth Login User", "resident.auth@test.com", passwordEncoder.encode("Secret123!"), "RESIDENT");
        userRepository.save(user);

        LoginRequest invalidLogin = new LoginRequest("resident.auth@test.com", "WrongPassword!");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidLogin)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testAccessSecuredEndpoint_WithValidToken_Success() throws Exception {
        User user = new User("Auth Access User", "resident.auth@test.com", passwordEncoder.encode("Secret123!"), "RESIDENT");
        userRepository.save(user);

        LoginRequest loginRequest = new LoginRequest("resident.auth@test.com", "Secret123!");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString()).get("token").asText();

        // Access secured endpoint GET /api/apartments
        mockMvc.perform(get("/api/apartments")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void testAccessSecuredEndpoint_Unauthenticated_Blocked() throws Exception {
        // Without Authorization header
        int responseStatus = mockMvc.perform(get("/api/apartments"))
                .andReturn()
                .getResponse()
                .getStatus();

        // Spring Security blocks unauthenticated access with 401 or 403
        assertTrue(responseStatus == 401 || responseStatus == 403,
                "Unauthenticated access must be blocked with HTTP 401 or 403, got: " + responseStatus);
    }
}
