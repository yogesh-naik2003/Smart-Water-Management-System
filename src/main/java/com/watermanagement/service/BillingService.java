package com.watermanagement.service;

import com.watermanagement.dto.BillingCycleRequest;
import com.watermanagement.dto.BulkWaterPurchaseRequest;
import com.watermanagement.dto.InvoiceDetailResponse;
import com.watermanagement.dto.InvoiceResponse;
import com.watermanagement.dto.TariffPlanRequest;
import com.watermanagement.dto.TariffPlanResponse;
import com.watermanagement.entity.*;
import com.watermanagement.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BillingService {

    private final BillingCycleRepository billingCycleRepository;
    private final InvoiceRepository invoiceRepository;
    private final TariffPlanRepository tariffPlanRepository;
    private final HouseholdRepository householdRepository;
    private final WaterMeterRepository meterRepository;
    private final WaterUsageLogRepository usageLogRepository;
    private final BulkWaterPurchaseRepository bulkWaterPurchaseRepository;
    private final ApartmentRepository apartmentRepository;
    private final ResidentRepository residentRepository;
    private final EmailService emailService;

    public BillingService(BillingCycleRepository billingCycleRepository, InvoiceRepository invoiceRepository,
                          TariffPlanRepository tariffPlanRepository, HouseholdRepository householdRepository,
                          WaterMeterRepository meterRepository, WaterUsageLogRepository usageLogRepository,
                          BulkWaterPurchaseRepository bulkWaterPurchaseRepository, ApartmentRepository apartmentRepository,
                          ResidentRepository residentRepository, EmailService emailService) {
        this.billingCycleRepository = billingCycleRepository;
        this.invoiceRepository = invoiceRepository;
        this.tariffPlanRepository = tariffPlanRepository;
        this.householdRepository = householdRepository;
        this.meterRepository = meterRepository;
        this.usageLogRepository = usageLogRepository;
        this.bulkWaterPurchaseRepository = bulkWaterPurchaseRepository;
        this.apartmentRepository = apartmentRepository;
        this.residentRepository = residentRepository;
        this.emailService = emailService;
    }

    @Transactional
    public TariffPlanResponse createTariffPlan(Long apartmentId, TariffPlanRequest request) {
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        TariffPlan tariff = new TariffPlan(apartment, request.name(), request.ratePerKl());
        if (request.tier1LimitKl() != null) {
            tariff.setTier1LimitKl(request.tier1LimitKl());
        }
        if (request.tier2RatePerKl() != null) {
            tariff.setTier2RatePerKl(request.tier2RatePerKl());
        }
        tariff = tariffPlanRepository.save(tariff);

        return new TariffPlanResponse(
                tariff.getId(),
                apartment.getId(),
                tariff.getName(),
                tariff.getRatePerKl(),
                tariff.getTier1LimitKl(),
                tariff.getTier2RatePerKl()
        );
    }

    @Transactional
    public BillingCycle openBillingCycle(Long apartmentId, BillingCycleRequest request) {
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        BillingCycle cycle = new BillingCycle(request.name(), request.startDate(), request.endDate());
        cycle.setApartment(apartment);
        cycle.setStatus("OPEN");
        return billingCycleRepository.save(cycle);
    }

    @Transactional
    public BulkWaterPurchase recordBulkPurchase(Long apartmentId, BulkWaterPurchaseRequest request) {
        Apartment apartment = apartmentRepository.findById(apartmentId)
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        BulkWaterPurchase purchase = new BulkWaterPurchase(apartment, request.purchaseDate(),
                request.volumeKl(), request.totalCost(), request.sourceType());
        return bulkWaterPurchaseRepository.save(purchase);
    }

    public List<BulkWaterPurchase> getBulkPurchases(Long apartmentId) {
        if (apartmentId != null) {
            return bulkWaterPurchaseRepository.findByApartmentId(apartmentId);
        }
        return bulkWaterPurchaseRepository.findAll();
    }

    @Transactional
    public List<InvoiceResponse> finalizeBillingCycle(Long cycleId) {
        return finalizeBillingCycle(null, cycleId);
    }

    @Transactional
    public List<InvoiceResponse> finalizeBillingCycle(Long apartmentId, Long cycleId) {
        BillingCycle cycle = billingCycleRepository.findById(cycleId)
                .orElseThrow(() -> new IllegalArgumentException("Billing Cycle not found"));

        if (!"OPEN".equals(cycle.getStatus())) {
            throw new IllegalStateException("Billing Cycle is not OPEN");
        }

        Apartment apartment = cycle.getApartment();
        if (apartment == null) {
            throw new IllegalStateException("Billing Cycle has no associated apartment");
        }

        if (apartmentId != null && !apartment.getId().equals(apartmentId)) {
            throw new IllegalArgumentException("Billing Cycle does not belong to the specified apartment");
        }

        TariffPlan tariff = tariffPlanRepository.findFirstByApartmentIdOrderByIdDesc(apartment.getId())
                .orElseThrow(() -> new IllegalArgumentException("No Tariff Plan found for apartment"));

        List<Household> households = householdRepository.findByApartmentId(apartment.getId());
        List<BulkWaterPurchase> purchases = bulkWaterPurchaseRepository.findByApartmentId(apartment.getId());

        // Calculate total bulk cost in this cycle
        BigDecimal totalBulkCost = purchases.stream()
                .filter(p -> !p.getPurchaseDate().isBefore(cycle.getStartDate()) && !p.getPurchaseDate().isAfter(cycle.getEndDate()))
                .map(BulkWaterPurchase::getTotalCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalApartmentArea = households.stream()
                .map(Household::getAreaSqft)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Invoice> generatedInvoices = new ArrayList<>();

        for (Household household : households) {
            Invoice invoice = new Invoice(cycle, household);

            // Tiered metered cost
            List<WaterMeter> meters = meterRepository.findByHouseholdId(household.getId());
            BigDecimal totalConsumption = BigDecimal.ZERO;

            if (!meters.isEmpty()) {
                WaterMeter meter = meters.get(0); // assume 1 meter for simplicity
                List<WaterUsageLog> logs = usageLogRepository.findByMeterIdAndReadingDateBetween(meter.getId(), cycle.getStartDate(), cycle.getEndDate());
                totalConsumption = logs.stream().map(WaterUsageLog::getMeterReadingKl).reduce(BigDecimal.ZERO, BigDecimal::add);
            }

            invoice.setMeteredConsumptionKl(totalConsumption);

            BigDecimal baseCharge = BigDecimal.ZERO;
            if (totalConsumption.compareTo(tariff.getTier1LimitKl()) <= 0) {
                baseCharge = totalConsumption.multiply(tariff.getRatePerKl());
            } else {
                BigDecimal tier1Cost = tariff.getTier1LimitKl().multiply(tariff.getRatePerKl());
                BigDecimal excess = totalConsumption.subtract(tariff.getTier1LimitKl());
                BigDecimal tier2Cost = excess.multiply(tariff.getTier2RatePerKl());
                baseCharge = tier1Cost.add(tier2Cost);
            }
            invoice.setBaseCharge(baseCharge);

            // Bulk Cost Distribution (Apportioned by area as fallback/shared distribution)
            BigDecimal sharedCharge = BigDecimal.ZERO;
            if (totalApartmentArea.compareTo(BigDecimal.ZERO) > 0) {
                sharedCharge = totalBulkCost.multiply(household.getAreaSqft())
                        .divide(totalApartmentArea, 2, RoundingMode.HALF_UP);
            }
            invoice.setSharedAreaCharge(sharedCharge);

            BigDecimal totalAmount = baseCharge.add(sharedCharge).add(invoice.getAdjustments());
            invoice.setTotalAmount(totalAmount);

            Invoice savedInvoice = invoiceRepository.save(invoice);
            generatedInvoices.add(savedInvoice);

            // Notify residents via transactional email
            List<Resident> residents = residentRepository.findByHouseholdId(household.getId());
            for (Resident resident : residents) {
                if (resident.getUser() != null) {
                    emailService.sendMonthlyBillNotification(
                            resident.getUser().getEmail(),
                            resident.getFullName(),
                            cycle.getName(),
                            totalAmount,
                            totalConsumption
                    );
                }
            }
        }

        cycle.setStatus("FINALIZED");
        billingCycleRepository.save(cycle);

        return generatedInvoices.stream().map(inv -> new InvoiceResponse(
                inv.getId(), inv.getHousehold().getId(), inv.getHousehold().getHouseNumber(),
                inv.getMeteredConsumptionKl(), inv.getBaseCharge(), inv.getSharedAreaCharge(),
                inv.getAdjustments(), inv.getTotalAmount()
        )).collect(Collectors.toList());
    }

    public List<BillingCycle> getBillingCycles(Long apartmentId) {
        if (apartmentId != null) {
            return billingCycleRepository.findByApartmentId(apartmentId);
        }
        return billingCycleRepository.findAll();
    }

    public List<TariffPlanResponse> getTariffPlans(Long apartmentId) {
        return tariffPlanRepository.findByApartmentId(apartmentId).stream()
                .map(t -> new TariffPlanResponse(
                        t.getId(),
                        t.getApartment().getId(),
                        t.getName(),
                        t.getRatePerKl(),
                        t.getTier1LimitKl(),
                        t.getTier2RatePerKl()
                ))
                .collect(Collectors.toList());
    }

    public List<InvoiceDetailResponse> getAllInvoices() {
        return invoiceRepository.findAllWithDetails().stream()
                .map(inv -> new InvoiceDetailResponse(
                        inv.getId(),
                        inv.getBillingCycle() != null ? inv.getBillingCycle().getName() : "Cycle " + inv.getId(),
                        inv.getHousehold() != null ? inv.getHousehold().getHouseNumber() : "H-N/A",
                        inv.getHousehold() != null && inv.getHousehold().getApartment() != null ? inv.getHousehold().getApartment().getId() : 1L,
                        inv.getHousehold() != null && inv.getHousehold().getApartment() != null ? inv.getHousehold().getApartment().getName() : "Main Block",
                        inv.getMeteredConsumptionKl(),
                        inv.getBaseCharge(),
                        inv.getSharedAreaCharge(),
                        inv.getTotalAmount(),
                        "Paid",
                        inv.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    public List<InvoiceDetailResponse> getInvoicesByApartment(Long apartmentId) {
        return invoiceRepository.findAllWithDetails().stream()
                .filter(inv -> inv.getHousehold() != null && inv.getHousehold().getApartment() != null && inv.getHousehold().getApartment().getId().equals(apartmentId))
                .map(inv -> new InvoiceDetailResponse(
                        inv.getId(),
                        inv.getBillingCycle() != null ? inv.getBillingCycle().getName() : "Cycle " + inv.getId(),
                        inv.getHousehold() != null ? inv.getHousehold().getHouseNumber() : "H-N/A",
                        inv.getHousehold().getApartment().getId(),
                        inv.getHousehold().getApartment().getName(),
                        inv.getMeteredConsumptionKl(),
                        inv.getBaseCharge(),
                        inv.getSharedAreaCharge(),
                        inv.getTotalAmount(),
                        "Paid",
                        inv.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }
}
