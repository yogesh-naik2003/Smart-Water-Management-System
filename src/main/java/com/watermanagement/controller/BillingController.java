package com.watermanagement.controller;

import com.watermanagement.dto.BillingCycleRequest;
import com.watermanagement.dto.BulkWaterPurchaseRequest;
import com.watermanagement.dto.InvoiceResponse;
import com.watermanagement.dto.TariffPlanRequest;
import com.watermanagement.dto.TariffPlanResponse;
import com.watermanagement.entity.BillingCycle;
import com.watermanagement.entity.BulkWaterPurchase;
import com.watermanagement.service.BillingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import com.watermanagement.service.InvoicePdfService;

@RestController
@RequestMapping("/api/apartments/{apartmentId}")
public class BillingController {

    private final BillingService billingService;
    private final InvoicePdfService invoicePdfService;

    public BillingController(BillingService billingService, InvoicePdfService invoicePdfService) {
        this.billingService = billingService;
        this.invoicePdfService = invoicePdfService;
    }

    @PostMapping("/tariff-plans")
    @ResponseStatus(HttpStatus.CREATED)
    public TariffPlanResponse createTariffPlan(@PathVariable Long apartmentId, @Valid @RequestBody TariffPlanRequest request) {
        return billingService.createTariffPlan(apartmentId, request);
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

    @GetMapping("/bulk-purchases")
    public List<BulkWaterPurchase> getBulkPurchases(@PathVariable Long apartmentId) {
        return billingService.getBulkPurchases(apartmentId);
    }

    @PostMapping("/billing-cycles/{cycleId}/finalize")
    public List<InvoiceResponse> finalizeBillingCycle(@PathVariable Long apartmentId, @PathVariable Long cycleId) {
        return billingService.finalizeBillingCycle(apartmentId, cycleId);
    }

    @GetMapping("/billing-cycles")
    public List<BillingCycle> getBillingCycles(@PathVariable Long apartmentId) {
        return billingService.getBillingCycles(apartmentId);
    }

    @GetMapping("/tariff-plans")
    public List<TariffPlanResponse> getTariffPlans(@PathVariable Long apartmentId) {
        return billingService.getTariffPlans(apartmentId);
    }

    @GetMapping("/invoices")
    public List<com.watermanagement.dto.InvoiceDetailResponse> getInvoices(@PathVariable Long apartmentId) {
        return billingService.getInvoicesByApartment(apartmentId);
    }

    @GetMapping("/invoices/{invoiceId}/pdf")
    public ResponseEntity<byte[]> downloadInvoicePdf(@PathVariable Long apartmentId, @PathVariable Long invoiceId) {
        byte[] pdfBytes = invoicePdfService.generateInvoicePdf(invoiceId);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "invoice_" + invoiceId + ".pdf");
        headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");

        return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
    }
}
