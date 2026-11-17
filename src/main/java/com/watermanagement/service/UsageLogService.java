package com.watermanagement.service;

import com.watermanagement.dto.WaterUsageLogDetailResponse;
import com.watermanagement.dto.WaterUsageLogRequest;
import com.watermanagement.dto.WaterUsageLogResponse;
import com.watermanagement.entity.Apartment;
import com.watermanagement.entity.Household;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
import com.watermanagement.repository.ApartmentRepository;
import com.watermanagement.repository.HouseholdRepository;
import com.watermanagement.repository.WaterMeterRepository;
import com.watermanagement.repository.WaterUsageLogRepository;
import com.watermanagement.user.User;
import com.watermanagement.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class UsageLogService {

    private final WaterUsageLogRepository usageLogRepository;
    private final WaterMeterRepository meterRepository;
    private final UserRepository userRepository;
    private final ApartmentRepository apartmentRepository;
    private final HouseholdRepository householdRepository;
    private final AlertEngineService alertEngineService;
    private final com.watermanagement.repository.AlertRepository alertRepository;

    public UsageLogService(WaterUsageLogRepository usageLogRepository,
                           WaterMeterRepository meterRepository,
                           UserRepository userRepository,
                           ApartmentRepository apartmentRepository,
                           HouseholdRepository householdRepository,
                           AlertEngineService alertEngineService,
                           com.watermanagement.repository.AlertRepository alertRepository) {
        this.usageLogRepository = usageLogRepository;
        this.meterRepository = meterRepository;
        this.userRepository = userRepository;
        this.apartmentRepository = apartmentRepository;
        this.householdRepository = householdRepository;
        this.alertEngineService = alertEngineService;
        this.alertRepository = alertRepository;
    }

    @Transactional
    public WaterUsageLogResponse recordUsage(WaterUsageLogRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        WaterMeter meter = meterRepository.findById(request.meterId())
                .orElseThrow(() -> new IllegalArgumentException("Meter not found"));

        if (usageLogRepository.findByMeterIdAndReadingDate(meter.getId(), request.readingDate()).isPresent()) {
            throw new IllegalArgumentException("Duplicate reading for this meter and date");
        }

        WaterUsageLog log = new WaterUsageLog(meter, request.readingDate(), request.meterReadingKl(), user);
        log = usageLogRepository.save(log);

        if (meter.getHousehold() != null) {
            alertEngineService.evaluateReadingForAlerts(meter.getHousehold(), meter, request.readingDate(), request.meterReadingKl());
        }

        return new WaterUsageLogResponse(
                log.getId(),
                log.getMeter().getId(),
                log.getReadingDate(),
                log.getMeterReadingKl(),
                "RECORDED"
        );
    }

    public List<WaterUsageLogResponse> getUsageHistory(Long meterId) {
        return usageLogRepository.findByMeterId(meterId).stream()
                .map(log -> new WaterUsageLogResponse(log.getId(), log.getMeter().getId(), log.getReadingDate(), log.getMeterReadingKl(), "RECORDED"))
                .collect(Collectors.toList());
    }

    public List<WaterUsageLogDetailResponse> getAllUsageLogs() {
        return usageLogRepository.findAllWithDetails().stream()
                .map(log -> {
                    String household = log.getMeter() != null && log.getMeter().getHousehold() != null
                            ? log.getMeter().getHousehold().getHouseNumber() : "N/A";
                    String apartment = log.getMeter() != null && log.getMeter().getHousehold() != null
                            && log.getMeter().getHousehold().getApartment() != null
                            ? log.getMeter().getHousehold().getApartment().getName() : "N/A";
                    String meterNum = log.getMeter() != null ? log.getMeter().getMeterNumber() : "MTR-" + log.getMeter().getId();
                    boolean isOveruse = log.getMeterReadingKl().compareTo(new BigDecimal("25")) > 0;
                    return new WaterUsageLogDetailResponse(
                            log.getId(),
                            log.getReadingDate(),
                            household,
                            apartment,
                            meterNum,
                            log.getMeterReadingKl(),
                            isOveruse ? "Overuse" : "Normal",
                            isOveruse ? "red" : "green"
                    );
                })
                .collect(Collectors.toList());
    }

    private LocalDate parseFlexibleDate(String dateStr) {
        String trimmed = dateStr.trim();
        List<DateTimeFormatter> formatters = List.of(
                DateTimeFormatter.ISO_LOCAL_DATE,
                DateTimeFormatter.ofPattern("d/M/yyyy"),
                DateTimeFormatter.ofPattern("dd/MM/yyyy"),
                DateTimeFormatter.ofPattern("d-M-yyyy"),
                DateTimeFormatter.ofPattern("dd-MM-yyyy"),
                DateTimeFormatter.ofPattern("yyyy/MM/dd")
        );
        for (DateTimeFormatter fmt : formatters) {
            try {
                return LocalDate.parse(trimmed, fmt);
            } catch (Exception ignored) {}
        }
        return LocalDate.parse(trimmed);
    }

    @Transactional
    public Map<String, Object> uploadCsv(MultipartFile file, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        int totalRows = 0;
        int successfulRows = 0;
        int updatedRows = 0;
        int failedRows = 0;
        int createdApartments = 0;
        int createdHouseholds = 0;
        List<Map<String, Object>> errors = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String headerLine = reader.readLine();
            if (headerLine == null) throw new IllegalArgumentException("Empty CSV file");

            String lowerHeader = headerLine.toLowerCase();
            boolean hasApartmentCol = lowerHeader.contains("apartment");
            boolean hasMeterCol = lowerHeader.contains("meter");

            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) continue;
                totalRows++;
                String[] parts = line.split(",");

                if (parts.length < 3) {
                    failedRows++;
                    errors.add(Map.of("row", totalRows, "reason", "Row has less than 3 columns"));
                    continue;
                }

                try {
                    String parsedAptName = null;
                    String parsedHouseNumber;
                    String parsedMeterNumber = null;
                    LocalDate readingDate;
                    BigDecimal reading;

                    if (parts.length >= 4 && hasApartmentCol) {
                        parsedAptName = parts[0].trim();
                        parsedHouseNumber = parts[1].trim();
                        if (parts.length >= 5 && hasMeterCol) {
                            parsedMeterNumber = parts[2].trim();
                            readingDate = parseFlexibleDate(parts[3]);
                            reading = new BigDecimal(parts[4].trim());
                        } else {
                            readingDate = parseFlexibleDate(parts[2]);
                            reading = new BigDecimal(parts[3].trim());
                        }
                    } else if (parts.length >= 3) {
                        // Could be HouseNumber, Date, Reading OR MeterId, Date, Reading
                        String firstCol = parts[0].trim();
                        readingDate = parseFlexibleDate(parts[1]);
                        reading = new BigDecimal(parts[2].trim());

                        if (reading.compareTo(BigDecimal.ZERO) < 0) {
                            failedRows++;
                            errors.add(Map.of("row", totalRows, "reason", "Reading value cannot be negative"));
                            continue;
                        }

                        boolean isPureNumber = firstCol.matches("^\\d+$");
                        if (isPureNumber && meterRepository.findById(Long.parseLong(firstCol)).isPresent()) {
                            // Legacy Meter ID match
                            WaterMeter existingMeter = meterRepository.findById(Long.parseLong(firstCol)).get();
                            if (usageLogRepository.findByMeterIdAndReadingDate(existingMeter.getId(), readingDate).isPresent()) {
                                failedRows++;
                                errors.add(Map.of("row", totalRows, "reason", "Duplicate reading for meter on this date"));
                                continue;
                            }
                            saveOrUpdateLog(existingMeter, readingDate, reading, user);
                            successfulRows++;
                            continue;
                        } else {
                            parsedHouseNumber = firstCol;
                        }
                    } else {
                        failedRows++;
                        errors.add(Map.of("row", totalRows, "reason", "Unsupported CSV row format"));
                        continue;
                    }

                    if (reading.compareTo(BigDecimal.ZERO) < 0) {
                        failedRows++;
                        errors.add(Map.of("row", totalRows, "reason", "Reading value cannot be negative"));
                        continue;
                    }

                    // 1. Resolve or Auto-Create Apartment
                    String finalAptName = (parsedAptName != null && !parsedAptName.isBlank()) ? parsedAptName : "Main Society Complex";
                    Apartment apartment = apartmentRepository.findAll().stream()
                            .filter(a -> a.getName().equalsIgnoreCase(finalAptName))
                            .findFirst()
                            .orElse(null);

                    if (apartment == null) {
                        apartment = new Apartment(finalAptName, "Society Main Road", user);
                        apartment = apartmentRepository.save(apartment);
                        createdApartments++;
                    }

                    // 2. Resolve or Auto-Create Household
                    final Apartment targetApt = apartment;
                    String finalHouseNum = parsedHouseNumber.trim();
                    Household household = householdRepository.findAll().stream()
                            .filter(h -> h.getApartment() != null && h.getApartment().getId().equals(targetApt.getId())
                                    && h.getHouseNumber().equalsIgnoreCase(finalHouseNum))
                            .findFirst()
                            .orElse(null);

                    if (household == null) {
                        household = new Household(targetApt, finalHouseNum);
                        household = householdRepository.save(household);
                        createdHouseholds++;
                    }

                    // 3. Resolve or Auto-Create Water Meter
                    String targetMeterNum = (parsedMeterNumber != null && !parsedMeterNumber.isBlank())
                            ? parsedMeterNumber
                            : "MTR-" + targetApt.getId() + "-" + finalHouseNum.replaceAll("\\s+", "");

                    final Household targetHh = household;
                    WaterMeter meter = meterRepository.findByMeterNumber(targetMeterNum).orElse(null);
                    if (meter == null) {
                        List<WaterMeter> existing = meterRepository.findByHouseholdId(targetHh.getId());
                        if (!existing.isEmpty()) {
                            meter = existing.get(0);
                        } else {
                            meter = new WaterMeter(targetHh, targetMeterNum, "SMART_DIGITAL", "KL", readingDate, true);
                            meter = meterRepository.save(meter);
                        }
                    }

                    // 4. Save Water Usage Log with duplicate detection
                    if (usageLogRepository.findByMeterIdAndReadingDate(meter.getId(), readingDate).isPresent()) {
                        failedRows++;
                        errors.add(Map.of("row", totalRows, "reason", "Duplicate reading for meter on this date"));
                        continue;
                    }
                    saveOrUpdateLog(meter, readingDate, reading, user);
                    successfulRows++;

                } catch (Exception e) {
                    failedRows++;
                    errors.add(Map.of("row", totalRows, "reason", "Parse error: " + e.getMessage()));
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to process CSV file: " + e.getMessage());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("totalRows", totalRows);
        result.put("successfulRows", successfulRows);
        result.put("updatedRows", updatedRows);
        result.put("createdApartments", createdApartments);
        result.put("createdHouseholds", createdHouseholds);
        result.put("failedRows", failedRows);
        result.put("errors", errors);
        return result;
    }

    private boolean saveOrUpdateLog(WaterMeter meter, LocalDate date, BigDecimal reading, User user) {
        boolean isUpdate;
        Optional<WaterUsageLog> existingOpt = usageLogRepository.findByMeterIdAndReadingDate(meter.getId(), date);
        if (existingOpt.isPresent()) {
            WaterUsageLog log = existingOpt.get();
            log.setMeterReadingKl(reading);
            usageLogRepository.save(log);
            isUpdate = true;
        } else {
            WaterUsageLog log = new WaterUsageLog(meter, date, reading, user);
            usageLogRepository.save(log);
            isUpdate = false;
        }

        if (meter.getHousehold() != null) {
            alertEngineService.evaluateReadingForAlerts(meter.getHousehold(), meter, date, reading);
        }
        return isUpdate;
    }

    @Transactional
    public WaterUsageLogDetailResponse updateUsageLog(Long id, com.watermanagement.dto.UpdateUsageLogRequest request) {
        WaterUsageLog log = usageLogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usage log with ID " + id + " not found"));

        if (request.readingKl() != null) {
            log.setMeterReadingKl(request.readingKl());
        }
        if (request.readingDate() != null) {
            log.setReadingDate(request.readingDate());
        }

        log = usageLogRepository.save(log);

        // Re-evaluate alerts for the household
        WaterMeter meter = log.getMeter();
        if (meter != null && meter.getHousehold() != null) {
            Household household = meter.getHousehold();

            // If the updated reading is <= 30.00, resolve prior high-usage alerts
            if (log.getMeterReadingKl().compareTo(new BigDecimal("30.00")) <= 0) {
                List<com.watermanagement.entity.Alert> alerts = alertRepository.findByHouseholdId(household.getId());
                for (com.watermanagement.entity.Alert a : alerts) {
                    if (!a.isResolved() && "HIGH_USAGE".equals(a.getAlertType())) {
                        a.setResolved(true);
                        alertRepository.save(a);
                    }
                }
            }

            // Trigger alert re-evaluation for anomalies or quotas
            alertEngineService.evaluateReadingForAlerts(household, meter, log.getReadingDate(), log.getMeterReadingKl());
        }

        String householdName = (meter != null && meter.getHousehold() != null) ? meter.getHousehold().getHouseNumber() : "N/A";
        String aptName = (meter != null && meter.getHousehold() != null && meter.getHousehold().getApartment() != null)
                ? meter.getHousehold().getApartment().getName() : "N/A";
        String meterNum = meter != null ? meter.getMeterNumber() : "MTR-" + log.getId();
        boolean isOveruse = log.getMeterReadingKl().compareTo(new BigDecimal("25.00")) > 0;

        return new WaterUsageLogDetailResponse(
                log.getId(),
                log.getReadingDate(),
                householdName,
                aptName,
                meterNum,
                log.getMeterReadingKl(),
                isOveruse ? "Overuse" : "Normal",
                isOveruse ? "red" : "green"
        );
    }

    @Transactional
    public void deleteUsageLog(Long id) {
        WaterUsageLog log = usageLogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usage log with ID " + id + " not found"));
        WaterMeter meter = log.getMeter();
        Household household = meter != null ? meter.getHousehold() : null;

        usageLogRepository.delete(log);

        if (household != null) {
            List<com.watermanagement.entity.Alert> alerts = alertRepository.findByHouseholdId(household.getId());
            for (com.watermanagement.entity.Alert a : alerts) {
                if (!a.isResolved() && "HIGH_USAGE".equals(a.getAlertType())) {
                    a.setResolved(true);
                    alertRepository.save(a);
                }
            }
        }
    }
}
