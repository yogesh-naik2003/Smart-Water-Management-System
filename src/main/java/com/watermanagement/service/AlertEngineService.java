package com.watermanagement.service;

import com.watermanagement.entity.Alert;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.AlertRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.WaterMeterRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class AlertEngineService {

    private final HouseholdRepository householdRepository;
    private final WaterMeterRepository meterRepository;
    private final WaterUsageLogRepository usageLogRepository;
    private final AlertRepository alertRepository;
    private final EmailService emailService;

    private static final BigDecimal THRESHOLD_KL =
            new BigDecimal("30.00");

    public AlertEngineService(
            HouseholdRepository householdRepository,
            WaterMeterRepository meterRepository,
            WaterUsageLogRepository usageLogRepository,
            AlertRepository alertRepository,
            EmailService emailService) {

        this.householdRepository = householdRepository;
        this.meterRepository = meterRepository;
        this.usageLogRepository = usageLogRepository;
        this.alertRepository = alertRepository;
        this.emailService = emailService;
    }

    // Runs every day at 2 AM
    @Scheduled(cron = "0 0 2 * * ?")
    @Transactional
    public void runAnomalyDetection() {

        LocalDate yesterday = LocalDate.now().minusDays(1);
        LocalDate thirtyDaysAgo = yesterday.minusDays(30);

        List<Household> households = householdRepository.findAll();

        for (Household household : households) {

            List<WaterMeter> meters =
                    meterRepository.findByHouseholdId(household.getId());

            if (meters.isEmpty()) {
                continue;
            }

            WaterMeter meter = meters.get(0);

            List<WaterUsageLog> pastLogs =
                    usageLogRepository.findByMeterIdAndReadingDateBetween(
                            meter.getId(),
                            thirtyDaysAgo,
                            yesterday
                    );

            if (pastLogs.isEmpty()) {
                continue;
            }

            // Check yesterday's reading
            WaterUsageLog latestLog = pastLogs.stream()
                    .filter(log ->
                            log.getReadingDate().equals(yesterday))
                    .findFirst()
                    .orElse(null);

            if (latestLog == null) {
                continue;
            }

            BigDecimal latestReading =
                    latestLog.getMeterReadingKl();

            // 1. High usage threshold check
            if (latestReading.compareTo(THRESHOLD_KL) > 0) {
                createAlert(
                        household,
                        "HIGH_USAGE",
                        "Household exceeded static daily threshold of "
                                + THRESHOLD_KL
                                + " KL with reading "
                                + latestReading
                                + " KL."
                );
            }

            // 2. Statistical outlier check (> 2 sigma)
            if (pastLogs.size() >= 7) {

                double sum = 0;

                for (WaterUsageLog log : pastLogs) {
                    sum += log.getMeterReadingKl().doubleValue();
                }

                double mean = sum / pastLogs.size();

                double varianceSum = 0;

                for (WaterUsageLog log : pastLogs) {
                    varianceSum += Math.pow(
                            log.getMeterReadingKl().doubleValue() - mean,
                            2
                    );
                }

                double variance = varianceSum / pastLogs.size();
                double stdDev = Math.sqrt(variance);
                double twoSigma = mean + (2 * stdDev);

                if (latestReading.doubleValue() > twoSigma
                        && latestReading.doubleValue() > mean + 1.0) {

                    createAlert(
                            household,
                            "POTENTIAL_LEAK",
                            "Usage of " + latestReading
                                    + " KL is > 2 sigma above the "
                                    + "30-day average of "
                                    + String.format("%.2f", mean)
                                    + " KL. Potential leak detected."
                    );
                }
            }
        }
    }

    @Transactional
    public void createAlert(
            Household household,
            String type,
            String message) {

        Alert alert = new Alert(
                household,
                household.getApartment(),
                type,
                message
        );

        alertRepository.save(alert);

        // Notify the apartment admin by email
        String adminEmail =
                household.getApartment().getCreatedBy().getEmail();

        emailService.sendEmail(
                adminEmail,
                "Water Alert: " + type,
                message
                        + "\nPlease take action to review the household's consumption."
        );

        System.out.println(
                "ALERT TRIGGERED: [" + type + "] " + message
        );
    }
}
