package com.watermanagement.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.watermanagement.dto.TariffPlanRequest;
import com.watermanagement.service.BillingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class GlobalExceptionHandlerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private BillingService billingService;

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testCreateTariffPlan_ValidationError_Returns400() throws Exception {
        // Missing name and negative rate
        TariffPlanRequest invalidRequest = new TariffPlanRequest("", new BigDecimal("-1.0"), new BigDecimal("-5.0"), null);

        mockMvc.perform(post("/api/apartments/1/tariff-plans")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.validationErrors.name").exists())
                .andExpect(jsonPath("$.validationErrors.ratePerKl").exists());
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testCreateTariffPlan_ApartmentNotFound_Returns404() throws Exception {
        TariffPlanRequest request = new TariffPlanRequest("Standard Plan", new BigDecimal("1.50"), new BigDecimal("10.0"), new BigDecimal("2.0"));

        when(billingService.createTariffPlan(eq(999L), any(TariffPlanRequest.class)))
                .thenThrow(new IllegalArgumentException("Apartment not found"));

        mockMvc.perform(post("/api/apartments/999/tariff-plans")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Apartment not found"));
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testCreateTariffPlan_Conflict_Returns409() throws Exception {
        TariffPlanRequest request = new TariffPlanRequest("Standard Plan", new BigDecimal("1.50"), null, null);

        when(billingService.createTariffPlan(eq(1L), any(TariffPlanRequest.class)))
                .thenThrow(new IllegalArgumentException("Tariff plan already exists"));

        mockMvc.perform(post("/api/apartments/1/tariff-plans")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.error").value("Conflict"))
                .andExpect(jsonPath("$.message").value("Tariff plan already exists"));
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testFinalizeBillingCycle_CycleNotOpen_Returns409() throws Exception {
        when(billingService.finalizeBillingCycle(eq(1L), eq(10L)))
                .thenThrow(new IllegalStateException("Billing Cycle is not OPEN"));

        mockMvc.perform(post("/api/apartments/1/billing-cycles/10/finalize"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Billing Cycle is not OPEN"));
    }

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void testDataIntegrityViolationException_Returns409() throws Exception {
        TariffPlanRequest request = new TariffPlanRequest("Standard Plan", new BigDecimal("1.50"), null, null);

        when(billingService.createTariffPlan(eq(1L), any(TariffPlanRequest.class)))
                .thenThrow(new DataIntegrityViolationException("Unique key constraint"));

        mockMvc.perform(post("/api/apartments/1/tariff-plans")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Database constraint violation or conflict"));
    }
}
