package com.watermanagement.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.watermanagement.dto.ApartmentRequest;
import com.watermanagement.dto.ApartmentResponse;
import com.watermanagement.service.ApartmentService;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApartmentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ApartmentService apartmentService;

    @Test
    @WithMockUser(username = "admin@test.com", roles = {"ADMIN"})
    void createApartment() throws Exception {
        ApartmentRequest request = new ApartmentRequest("Sunrise", "123 Main St");
        ApartmentResponse response = new ApartmentResponse(1L, "Sunrise", "123 Main St");

        when(apartmentService.createApartment(any(ApartmentRequest.class), eq("admin@test.com"))).thenReturn(response);

        mockMvc.perform(post("/api/apartments")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Sunrise"));
    }
}
