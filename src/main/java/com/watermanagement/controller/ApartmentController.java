package com.watermanagement.controller;

import com.watermanagement.dto.ApartmentRequest;
import com.watermanagement.dto.ApartmentResponse;
import com.watermanagement.service.ApartmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/apartments")
public class ApartmentController {

    private final ApartmentService apartmentService;

    public ApartmentController(ApartmentService apartmentService) {
        this.apartmentService = apartmentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApartmentResponse createApartment(@Valid @RequestBody ApartmentRequest request, Authentication authentication) {
        return apartmentService.createApartment(request, authentication.getName());
    }

    @GetMapping
    public List<ApartmentResponse> getAllApartments() {
        return apartmentService.getAllApartments();
    }
}
