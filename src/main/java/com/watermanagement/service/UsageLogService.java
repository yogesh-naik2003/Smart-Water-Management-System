package com.watermanagement.service;

import com.watermanagement.dto.WaterUsageLogDetailResponse;
import com.watermanagement.dto.WaterUsageLogRequest;
import com.watermanagement.dto.WaterUsageLogResponse;
import com.watermanagement.entity.WaterMeter;
import com.watermanagement.entity.WaterUsageLog;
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
import java.util.*;
import java.util.stream.Collectors;

@Service
public class UsageLogService {

    private final WaterUsageLogRepository usageLogRepository;
    private final WaterMeterRepository meterRepository;
    private final UserRepository userRepository;

    public UsageLogService(WaterUsageLogRepository usageLogRepository, WaterMeterRepository meterRepository, UserRepository userRepository) {
        this.usageLogRepository = usageLogRepository;
        this.meterRepository = meterRepository;
        this.userRepository = userRepository;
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

        return new WaterUsageLogResponse(log.getId(), meter.getId(), log.getReadingDate(), log.getMeterReadingKl(), "RECORDED");
    }

    public List<WaterUsageLogResponse> getUsageHistory(Long meterId) {
        return usageLogRepository.findByMeterId(meterId).stream()
                .map(log -> new WaterUsageLogResponse(log.getId(), log.getMeter().getId(), log.getReadingDate(), log.getMeterReadingKl(), "RECORDED"))
                .collect(Collectors.toList());
    }

    public List<WaterUsageLogDetailResponse> getAllUsageLogs() {
        return usageLogRepository.findAll().stream()
                .sorted((a, b) -> b.getReadingDate().compareTo(a.getReadingDate()))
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

    @Transactional
    public Map<String, Object> uploadCsv(MultipartFile file, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        int totalRows = 0;
        int successfulRows = 0;
        int failedRows = 0;
        List<Map<String, Object>> errors = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String headerLine = reader.readLine(); // skip header
            if (headerLine == null) throw new IllegalArgumentException("Empty CSV file");
            
            String line;
            while ((line = reader.readLine()) != null) {
                totalRows++;
                String[] parts = line.split(",");
                if (parts.length < 3) {
                    failedRows++;
                    errors.add(Map.of("row", totalRows, "reason", "Invalid row format"));
                    continue;
                }

                try {
                    Long meterId = Long.parseLong(parts[0].trim());
                    LocalDate readingDate = LocalDate.parse(parts[1].trim());
                    BigDecimal reading = new BigDecimal(parts[2].trim());

                    if (reading.compareTo(BigDecimal.ZERO) < 0) {
                        failedRows++;
                        errors.add(Map.of("row", totalRows, "reason", "Reading cannot be negative"));
                        continue;
                    }

                    WaterMeter meter = meterRepository.findById(meterId).orElse(null);
                    if (meter == null) {
                        failedRows++;
                        errors.add(Map.of("row", totalRows, "reason", "Meter not found"));
                        continue;
                    }

                    if (usageLogRepository.findByMeterIdAndReadingDate(meterId, readingDate).isPresent()) {
                        failedRows++;
                        errors.add(Map.of("row", totalRows, "reason", "Duplicate reading for this meter and date"));
                        continue;
                    }

                    WaterUsageLog log = new WaterUsageLog(meter, readingDate, reading, user);
                    usageLogRepository.save(log);
                    successfulRows++;

                } catch (Exception e) {
                    failedRows++;
                    errors.add(Map.of("row", totalRows, "reason", "Invalid data type or parse error: " + e.getMessage()));
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse CSV file: " + e.getMessage());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("totalRows", totalRows);
        result.put("successfulRows", successfulRows);
        result.put("failedRows", failedRows);
        result.put("errors", errors);
        return result;
    }
}
