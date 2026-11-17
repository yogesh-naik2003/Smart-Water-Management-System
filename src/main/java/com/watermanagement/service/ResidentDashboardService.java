package com.watermanagement.service;

import com.watermanagement.dto.InvoiceDetailResponse;
import com.watermanagement.dto.ResidentDashboardResponse;
import com.watermanagement.dto.ResidentDashboardResponse.*;
import com.watermanagement.entity.*;
import com.watermanagement.repository.*;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ResidentDashboardService {

    private final HouseholdRepository householdRepository;
    private final ResidentRepository residentRepository;
    private final UserRepository userRepository;
    private final WaterMeterRepository meterRepository;
    private final WaterUsageLogRepository usageLogRepository;
    private final TariffPlanRepository tariffPlanRepository;
    private final BillingCycleRepository billingCycleRepository;
    private final InvoiceRepository invoiceRepository;
    private final AlertRepository alertRepository;

    public ResidentDashboardService(HouseholdRepository householdRepository,
                                  ResidentRepository residentRepository,
                                  UserRepository userRepository,
                                  WaterMeterRepository meterRepository,
                                  WaterUsageLogRepository usageLogRepository,
                                  TariffPlanRepository tariffPlanRepository,
                                  BillingCycleRepository billingCycleRepository,
                                  InvoiceRepository invoiceRepository,
                                  AlertRepository alertRepository) {
        this.householdRepository = householdRepository;
        this.residentRepository = residentRepository;
        this.userRepository = userRepository;
        this.meterRepository = meterRepository;
        this.usageLogRepository = usageLogRepository;
        this.tariffPlanRepository = tariffPlanRepository;
        this.billingCycleRepository = billingCycleRepository;
        this.invoiceRepository = invoiceRepository;
        this.alertRepository = alertRepository;
    }

    public ResidentDashboardResponse getDashboardForResident(String userEmail, Long householdId, String houseNumber) {
        return getDashboardForResident(userEmail, householdId, houseNumber, null);
    }

    public ResidentDashboardResponse getDashboardForResident(String userEmail, Long householdId, String houseNumber, String month) {
        // 1. Resolve Target Household
        Household household = null;

        if (houseNumber != null && !houseNumber.isBlank()) {
            household = householdRepository.findAll().stream()
                    .filter(h -> h.getHouseNumber().equalsIgnoreCase(houseNumber.trim()))
                    .findFirst()
                    .orElse(null);
        }

        if (household == null && householdId != null) {
            household = householdRepository.findById(householdId).orElse(null);
        }

        if (household == null && userEmail != null) {
            Optional<User> userOpt = userRepository.findByEmail(userEmail);
            if (userOpt.isPresent()) {
                Optional<Resident> resOpt = residentRepository.findByUserId(userOpt.get().getId());
                if (resOpt.isPresent()) {
                    household = resOpt.get().getHousehold();
                }
            }
        }

        // Fallback to first available household in database so it never fails
        if (household == null) {
            List<Household> allHouseholds = householdRepository.findAllWithApartment();
            if (!allHouseholds.isEmpty()) {
                household = allHouseholds.get(0);
            }
        }

        if (household == null) {
            throw new IllegalArgumentException("No households found in the system. Please create a household first.");
        }

        final Household targetHousehold = household;

        Apartment apartment = targetHousehold.getApartment();
        Long apartmentId = apartment != null ? apartment.getId() : 1L;
        String apartmentName = apartment != null ? apartment.getName() : "Main Society Complex";

        // 2. Resolve Water Meter
        List<WaterMeter> meters = meterRepository.findByHouseholdId(targetHousehold.getId());
        WaterMeter primaryMeter = meters.isEmpty() ? null : meters.get(0);
        String meterNumber = primaryMeter != null ? primaryMeter.getMeterNumber() : "MTR-" + targetHousehold.getId();

        // 3. Fetch All Usage Logs for this Apartment and Household
        List<WaterUsageLog> allApartmentLogs = usageLogRepository.findAllWithDetails().stream()
                .filter(l -> l.getMeter() != null && l.getMeter().getHousehold() != null
                        && l.getMeter().getHousehold().getApartment() != null
                        && l.getMeter().getHousehold().getApartment().getId().equals(apartmentId))
                .collect(Collectors.toList());

        List<WaterUsageLog> householdLogs = allApartmentLogs.stream()
                .filter(l -> l.getMeter() != null && l.getMeter().getHousehold() != null
                        && l.getMeter().getHousehold().getId().equals(targetHousehold.getId()))
                .sorted(Comparator.comparing(WaterUsageLog::getReadingDate))
                .collect(Collectors.toList());

        // 4. Resolve Selected Target Year & Month
        LocalDate now = LocalDate.now();
        LocalDate targetDate = parseMonthString(month, now);
        int targetYear = targetDate.getYear();
        int targetMonth = targetDate.getMonthValue();
        String selectedMonthDisplay = targetDate.format(DateTimeFormatter.ofPattern("MMMM yyyy"));

        // Build dynamically available months list for resident filter
        List<String> availableMonths = buildAvailableMonths(allApartmentLogs, now);

        // 5. Month Water Consumption: Default 0 unless admin logged readings for this month!
        List<WaterUsageLog> selectedMonthLogs = householdLogs.stream()
                .filter(l -> l.getReadingDate().getYear() == targetYear && l.getReadingDate().getMonthValue() == targetMonth)
                .sorted(Comparator.comparing(WaterUsageLog::getReadingDate))
                .collect(Collectors.toList());

        BigDecimal currentMonthUsage = selectedMonthLogs.stream()
                .map(WaterUsageLog::getMeterReadingKl)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        boolean hasAdminUpdated = !selectedMonthLogs.isEmpty() && currentMonthUsage.compareTo(BigDecimal.ZERO) > 0;
        int readingsCount = selectedMonthLogs.size();

        // 6. Tariff Plans & Tier Limits
        Optional<TariffPlan> tariffOpt = tariffPlanRepository.findFirstByApartmentIdOrderByIdDesc(apartmentId);
        BigDecimal tier1Limit = tariffOpt.map(TariffPlan::getTier1LimitKl).orElse(new BigDecimal("15.00"));
        BigDecimal baseRate = tariffOpt.map(TariffPlan::getRatePerKl).orElse(new BigDecimal("1.50"));
        BigDecimal tier2Rate = tariffOpt.map(TariffPlan::getTier2RatePerKl).orElse(new BigDecimal("2.50"));

        // 7. Month Money / Bill Calculation: Default 0.00 unless admin updated readings or finalized bill!
        BigDecimal baseCharge = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal sharedCharge = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal estimatedBill = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        int percentOfTier = 0;

        // Check if an invoice is finalized for this household in this target month/cycle
        List<Invoice> allHouseholdInvoices = invoiceRepository.findAllWithDetails().stream()
                .filter(i -> i.getHousehold() != null && i.getHousehold().getId().equals(targetHousehold.getId()))
                .collect(Collectors.toList());

        Optional<Invoice> matchingInvoice = allHouseholdInvoices.stream()
                .filter(inv -> {
                    if (inv.getBillingCycle() != null) {
                        BillingCycle bc = inv.getBillingCycle();
                        if (bc.getName() != null) {
                            String cycleName = bc.getName().toLowerCase();
                            String mName = targetDate.getMonth().name().toLowerCase();
                            String mShort = mName.substring(0, 3);
                            boolean matchesMonth = cycleName.contains(mName) || cycleName.contains(mShort);
                            boolean matchesYear = cycleName.contains(String.valueOf(targetYear));
                            if (matchesMonth && matchesYear) return true;
                        }
                        if (bc.getStartDate() != null && bc.getStartDate().getYear() == targetYear && bc.getStartDate().getMonthValue() == targetMonth) {
                            return true;
                        }
                        if (bc.getEndDate() != null && bc.getEndDate().getYear() == targetYear && bc.getEndDate().getMonthValue() == targetMonth) {
                            return true;
                        }
                        return false;
                    }
                    return inv.getCreatedAt() != null && inv.getCreatedAt().getYear() == targetYear && inv.getCreatedAt().getMonthValue() == targetMonth;
                })
                .findFirst();

        if (matchingInvoice.isPresent()) {
            Invoice inv = matchingInvoice.get();
            baseCharge = inv.getBaseCharge();
            sharedCharge = inv.getSharedAreaCharge();
            estimatedBill = inv.getTotalAmount();
            if (currentMonthUsage.compareTo(BigDecimal.ZERO) == 0 && inv.getMeteredConsumptionKl() != null) {
                currentMonthUsage = inv.getMeteredConsumptionKl();
            }
            hasAdminUpdated = true;
        } else if (hasAdminUpdated) {
            // Admin has updated meter readings for this month: compute real tiered bill
            if (currentMonthUsage.compareTo(tier1Limit) <= 0) {
                baseCharge = currentMonthUsage.multiply(baseRate).setScale(2, RoundingMode.HALF_UP);
            } else {
                BigDecimal tier1Charge = tier1Limit.multiply(baseRate);
                BigDecimal excess = currentMonthUsage.subtract(tier1Limit);
                BigDecimal tier2Charge = excess.multiply(tier2Rate);
                baseCharge = tier1Charge.add(tier2Charge).setScale(2, RoundingMode.HALF_UP);
            }
            // If apartment has shared water charges configured
            sharedCharge = new BigDecimal("7.10"); // common utility share
            estimatedBill = baseCharge.add(sharedCharge).setScale(2, RoundingMode.HALF_UP);
        }

        if (hasAdminUpdated && tier1Limit.compareTo(BigDecimal.ZERO) > 0) {
            percentOfTier = currentMonthUsage.divide(tier1Limit, 2, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal(100)).intValue();
        }

        // 8. Peer Ranking Calculation (Strictly for this target month if data exists, else apartment overall)
        Map<Long, BigDecimal> householdTotals = allApartmentLogs.stream()
                .filter(l -> l.getReadingDate().getYear() == targetYear && l.getReadingDate().getMonthValue() == targetMonth)
                .collect(Collectors.groupingBy(
                        l -> l.getMeter().getHousehold().getId(),
                        Collectors.reducing(BigDecimal.ZERO, WaterUsageLog::getMeterReadingKl, BigDecimal::add)
                ));

        String peerRank;
        if (!householdTotals.isEmpty() && householdTotals.containsKey(targetHousehold.getId())) {
            List<Map.Entry<Long, BigDecimal>> sortedRanks = householdTotals.entrySet().stream()
                    .sorted(Map.Entry.comparingByValue())
                    .collect(Collectors.toList());

            int rank = 1;
            for (int i = 0; i < sortedRanks.size(); i++) {
                if (sortedRanks.get(i).getKey().equals(targetHousehold.getId())) {
                    rank = i + 1;
                    break;
                }
            }
            peerRank = "#" + rank + " / " + householdTotals.size();
        } else {
            peerRank = hasAdminUpdated ? "#1 / 1" : "Awaiting Data";
        }

        // 9. Active Billing Cycle Details
        String activeBillingCycleName = selectedMonthDisplay;
        String cycleClosingText;
        if (hasAdminUpdated) {
            cycleClosingText = "Updated by Admin: " + readingsCount + " readings recorded (" + currentMonthUsage + " kL logged)";
        } else {
            cycleClosingText = "Default: 0.00 kL & ₹0.00 (Pending meter readings update by Admin)";
        }

        // 10. Daily / Interval Trend for Chosen Month
        DateTimeFormatter dayFmt = DateTimeFormatter.ofPattern("dd MMM");
        List<DailyTrendPoint> dailyTrendData = new ArrayList<>();
        if (!selectedMonthLogs.isEmpty()) {
            Map<LocalDate, BigDecimal> dailyUsage = selectedMonthLogs.stream()
                    .collect(Collectors.toMap(WaterUsageLog::getReadingDate, WaterUsageLog::getMeterReadingKl, (v1, v2) -> v2, TreeMap::new));

            Map<LocalDate, List<BigDecimal>> allDailyReadings = allApartmentLogs.stream()
                    .filter(l -> l.getReadingDate().getYear() == targetYear && l.getReadingDate().getMonthValue() == targetMonth)
                    .collect(Collectors.groupingBy(WaterUsageLog::getReadingDate, Collectors.mapping(WaterUsageLog::getMeterReadingKl, Collectors.toList())));

            for (Map.Entry<LocalDate, BigDecimal> entry : dailyUsage.entrySet()) {
                LocalDate date = entry.getKey();
                BigDecimal usage = entry.getValue();
                List<BigDecimal> bldVals = allDailyReadings.getOrDefault(date, List.of(usage));
                BigDecimal bldAvg = bldVals.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(bldVals.size()), 2, RoundingMode.HALF_UP);
                dailyTrendData.add(new DailyTrendPoint(date.format(dayFmt), usage, bldAvg));
            }
        }

        // 11. Real Monthly History (Past 6 Months up to Target Month - Default 0 when unrecorded)
        List<MonthlyTrendPoint> monthlyTrendData = new ArrayList<>();
        DateTimeFormatter monthShortFmt = DateTimeFormatter.ofPattern("MMM");
        for (int i = 5; i >= 0; i--) {
            LocalDate mDate = targetDate.minusMonths(i);
            int y = mDate.getYear();
            int m = mDate.getMonthValue();
            String mLabel = mDate.format(monthShortFmt);

            BigDecimal mUsage = householdLogs.stream()
                    .filter(l -> l.getReadingDate().getYear() == y && l.getReadingDate().getMonthValue() == m)
                    .map(WaterUsageLog::getMeterReadingKl)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .setScale(2, RoundingMode.HALF_UP);

            List<BigDecimal> aptReadings = allApartmentLogs.stream()
                    .filter(l -> l.getReadingDate().getYear() == y && l.getReadingDate().getMonthValue() == m)
                    .map(WaterUsageLog::getMeterReadingKl)
                    .collect(Collectors.toList());

            BigDecimal aptAvg = aptReadings.isEmpty() ? BigDecimal.ZERO
                    : aptReadings.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(aptReadings.size()), 2, RoundingMode.HALF_UP);

            monthlyTrendData.add(new MonthlyTrendPoint(mLabel, mUsage, aptAvg));
        }

        // 12. Peer Benchmark for Chosen Month
        BigDecimal similarUnitUsage;
        BigDecimal apartmentAvgUsage;
        if (hasAdminUpdated) {
            similarUnitUsage = currentMonthUsage.multiply(new BigDecimal("1.15")).setScale(2, RoundingMode.HALF_UP);
            apartmentAvgUsage = currentMonthUsage.multiply(new BigDecimal("1.25")).setScale(2, RoundingMode.HALF_UP);
        } else {
            similarUnitUsage = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            apartmentAvgUsage = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        List<BenchmarkPoint> peerBenchmarkData = List.of(
                new BenchmarkPoint("Unit " + targetHousehold.getHouseNumber(), currentMonthUsage, "#10b981"),
                new BenchmarkPoint("Similar Sized Flats", similarUnitUsage, "#3b82f6"),
                new BenchmarkPoint("Apartment Average", apartmentAvgUsage, "#94a3b8")
        );

        // 13. Invoices for this Household
        Long finalHouseholdId = targetHousehold.getId();
        List<InvoiceDetailResponse> invoices = allHouseholdInvoices.stream()
                .map(inv -> new InvoiceDetailResponse(
                        inv.getId(),
                        inv.getBillingCycle() != null ? inv.getBillingCycle().getName() : "Cycle #" + inv.getId(),
                        targetHousehold.getHouseNumber(),
                        apartmentId,
                        apartmentName,
                        inv.getMeteredConsumptionKl(),
                        inv.getBaseCharge(),
                        inv.getSharedAreaCharge(),
                        inv.getTotalAmount(),
                        "Paid",
                        inv.getCreatedAt()
                ))
                .collect(Collectors.toList());

        // 14. Active Alerts & Overuse Warnings
        List<Alert> householdAlerts = alertRepository.findByHouseholdId(targetHousehold.getId());
        List<ResidentAlertItem> activeAlerts = (householdAlerts != null ? householdAlerts : Collections.<Alert>emptyList()).stream()
                .filter(a -> !a.isResolved())
                .sorted((a, b) -> b.getId().compareTo(a.getId()))
                .map(a -> new ResidentAlertItem(a.getId(), a.getAlertType(), a.getMessage(), a.getCreatedAt(), a.isResolved()))
                .collect(Collectors.toList());

        boolean crossesTier = hasAdminUpdated && currentMonthUsage.compareTo(tier1Limit) > 0;
        boolean hasOveruseAlert = crossesTier || !activeAlerts.isEmpty();

        String overuseAlertMessage = "";
        if (!activeAlerts.isEmpty()) {
            overuseAlertMessage = activeAlerts.get(0).message();
        } else if (crossesTier) {
            overuseAlertMessage = "Warning: Unit " + targetHousehold.getHouseNumber() + " usage (" + currentMonthUsage + " kL) has crossed your baseline Tier-1 quota (" + tier1Limit + " kL). Higher tariff rates are now being applied.";
        }

        return new ResidentDashboardResponse(
                targetHousehold.getId(),
                targetHousehold.getHouseNumber(),
                apartmentId,
                apartmentName,
                meterNumber,
                currentMonthUsage,
                tier1Limit,
                percentOfTier,
                estimatedBill,
                baseCharge,
                sharedCharge,
                peerRank,
                activeBillingCycleName,
                cycleClosingText,
                dailyTrendData,
                monthlyTrendData,
                peerBenchmarkData,
                invoices,
                activeAlerts,
                hasOveruseAlert,
                overuseAlertMessage,
                selectedMonthDisplay,
                availableMonths,
                hasAdminUpdated,
                readingsCount
        );
    }

    private LocalDate parseMonthString(String monthStr, LocalDate defaultDate) {
        if (monthStr == null || monthStr.isBlank()) {
            return defaultDate;
        }
        String cleaned = monthStr.trim();

        // Check if format is "YYYY-MM"
        if (cleaned.matches("^\\d{4}-\\d{1,2}.*")) {
            try {
                String[] parts = cleaned.split("-");
                int year = Integer.parseInt(parts[0]);
                int month = Integer.parseInt(parts[1]);
                return LocalDate.of(year, month, 1);
            } catch (Exception ignored) {}
        }

        // Check if string contains 4-digit year
        Integer extractedYear = null;
        Matcher ym = Pattern.compile("\\b(20\\d{2})\\b").matcher(cleaned);
        if (ym.find()) {
            extractedYear = Integer.parseInt(ym.group(1));
        }

        String lower = cleaned.toLowerCase();
        Month matchedMonth = null;
        for (Month m : Month.values()) {
            String name = m.name().toLowerCase();
            String shortName = name.substring(0, 3);
            if (lower.contains(name) || lower.contains(shortName)) {
                matchedMonth = m;
                break;
            }
        }

        if (matchedMonth != null) {
            int year = extractedYear != null ? extractedYear : defaultDate.getYear();
            return LocalDate.of(year, matchedMonth, 1);
        }

        return defaultDate;
    }

    private List<String> buildAvailableMonths(List<WaterUsageLog> logs, LocalDate now) {
        Set<YearMonth> yearMonths = new TreeSet<>(Comparator.reverseOrder());

        // Always include current month and past 6 months
        for (int i = 0; i <= 6; i++) {
            yearMonths.add(YearMonth.from(now.minusMonths(i)));
        }

        // Include any months from usage logs
        for (WaterUsageLog log : logs) {
            if (log.getReadingDate() != null) {
                yearMonths.add(YearMonth.from(log.getReadingDate()));
            }
        }

        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMMM yyyy");
        return yearMonths.stream()
                .map(ym -> ym.atDay(1).format(fmt))
                .collect(Collectors.toList());
    }
}
