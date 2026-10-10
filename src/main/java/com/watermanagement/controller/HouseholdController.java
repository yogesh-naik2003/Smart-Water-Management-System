package com.watermanagement.controller;

import com.watermanagement.dto.*;
import com.watermanagement.service.HouseholdService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class HouseholdController {

    private final HouseholdService householdService;

    public HouseholdController(HouseholdService householdService) {
        this.householdService = householdService;
    }

    @PostMapping("/apartments/{id}/households")
    @ResponseStatus(HttpStatus.CREATED)
    public HouseholdResponse createHousehold(@PathVariable("id") Long apartmentId, @Valid @RequestBody HouseholdRequest request) {
        return householdService.createHousehold(apartmentId, request);
    }

    @GetMapping("/households/{id}")
    public HouseholdResponse getHousehold(@PathVariable("id") Long householdId) {
        return householdService.getHousehold(householdId);
    }

    @GetMapping("/households")
    public java.util.List<HouseholdResponse> getAllHouseholds() {
        return householdService.getAllHouseholds();
    }

    @PostMapping("/households/{id}/residents")
    @ResponseStatus(HttpStatus.CREATED)
    public ResidentResponse assignResident(@PathVariable("id") Long householdId, @Valid @RequestBody ResidentRequest request) {
        return householdService.assignResident(householdId, request);
    }
}
