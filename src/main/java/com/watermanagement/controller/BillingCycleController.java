package com.watermanagement.controller;

import com.watermanagement.entity.BillingCycle;
import com.watermanagement.service.BillingService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/billing-cycles")
public class BillingCycleController {

    private final BillingService billingService;

    public BillingCycleController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping
    public List<BillingCycle> getAllBillingCycles() {
        return billingService.getBillingCycles(null);
    }
}
