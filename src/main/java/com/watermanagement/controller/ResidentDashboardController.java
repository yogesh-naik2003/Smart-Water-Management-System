package com.watermanagement.controller;

import com.watermanagement.dto.ResidentDashboardResponse;
import com.watermanagement.service.ResidentDashboardService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resident")
public class ResidentDashboardController {

    private final ResidentDashboardService residentDashboardService;

    public ResidentDashboardController(ResidentDashboardService residentDashboardService) {
        this.residentDashboardService = residentDashboardService;
    }

    @GetMapping("/dashboard")
    public ResidentDashboardResponse getResidentDashboard(
            @RequestParam(value = "householdId", required = false) Long householdId,
            @RequestParam(value = "houseNumber", required = false) String houseNumber,
            @RequestParam(value = "month", required = false) String month,
            Authentication authentication
    ) {
        String userEmail = authentication != null ? authentication.getName() : null;
        return residentDashboardService.getDashboardForResident(userEmail, householdId, houseNumber, month);
    }
}
