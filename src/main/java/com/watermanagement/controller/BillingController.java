package com.watermanagement.controller;

import com.watermanagement.dto.BillingCycleRequest;
import com.watermanagement.dto.BulkWaterPurchaseRequest;
import com.watermanagement.dto.InvoiceResponse;
import com.watermanagement.entity.BillingCycle;
import com.watermanagement.entity.BulkWaterPurchase;
import com.watermanagement.service.BillingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/apartments/{apartmentId}")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @PostMapping("/billing-cycles")
    @ResponseStatus(HttpStatus.CREATED)
    public BillingCycle openBillingCycle(@PathVariable Long apartmentId, @Valid @RequestBody BillingCycleRequest request) {
        return billingService.openBillingCycle(apartmentId, request);
    }

    @PostMapping("/bulk-purchases")
    @ResponseStatus(HttpStatus.CREATED)
    public BulkWaterPurchase recordBulkPurchase(@PathVariable Long apartmentId, @Valid @RequestBody BulkWaterPurchaseRequest request) {
        return billingService.recordBulkPurchase(apartmentId, request);
    }

    @PostMapping("/billing-cycles/{cycleId}/finalize")
    public List<InvoiceResponse> finalizeBillingCycle(@PathVariable Long apartmentId, @PathVariable Long cycleId) {
        return billingService.finalizeBillingCycle(cycleId);
    }
}
