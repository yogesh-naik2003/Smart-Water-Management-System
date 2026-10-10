package com.watermanagement.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.watermanagement.dto.HouseholdRequest;
import com.watermanagement.dto.HouseholdResponse;
import com.watermanagement.dto.ResidentRequest;
import com.watermanagement.dto.ResidentResponse;
import com.watermanagement.service.HouseholdService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class HouseholdControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private HouseholdService householdService;

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void createHousehold() throws Exception {
        HouseholdRequest request = new HouseholdRequest("A101");
        HouseholdResponse response = new HouseholdResponse(1L, 1L, "A101");

        when(householdService.createHousehold(eq(1L), any(HouseholdRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/apartments/1/households")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.houseNumber").value("A101"));
    }
    
    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void assignResident() throws Exception {
        ResidentRequest request = new ResidentRequest("john@test.com", "1234567890");
        ResidentResponse response = new ResidentResponse(1L, 1L, 1L, "John Doe", "1234567890");

        when(householdService.assignResident(eq(1L), any(ResidentRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/households/1/residents")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fullName").value("John Doe"));
    }
}
