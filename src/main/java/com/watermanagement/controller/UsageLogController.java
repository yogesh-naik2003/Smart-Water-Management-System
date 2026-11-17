package com.watermanagement.controller;

import com.watermanagement.dto.WaterUsageLogRequest;
import com.watermanagement.dto.WaterUsageLogResponse;
import com.watermanagement.service.UsageLogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class UsageLogController {

    private final UsageLogService usageLogService;

    public UsageLogController(UsageLogService usageLogService) {
        this.usageLogService = usageLogService;
    }

    @PostMapping("/usage-logs")
    @ResponseStatus(HttpStatus.CREATED)
    public WaterUsageLogResponse recordUsage(@Valid @RequestBody WaterUsageLogRequest request, Authentication authentication) {
        return usageLogService.recordUsage(request, authentication.getName());
    }

    @GetMapping("/meters/{id}/usage-logs")
    public List<WaterUsageLogResponse> getUsageHistory(@PathVariable("id") Long meterId) {
        return usageLogService.getUsageHistory(meterId);
    }

    @GetMapping("/usage-logs")
    public List<com.watermanagement.dto.WaterUsageLogDetailResponse> getAllUsageLogs() {
        return usageLogService.getAllUsageLogs();
    }

    @PostMapping("/usage-logs/upload")
    public Map<String, Object> uploadCsv(@RequestParam("file") MultipartFile file, Authentication authentication) {
        return usageLogService.uploadCsv(file, authentication.getName());
    }

    @GetMapping("/usage-logs/template")
    public org.springframework.http.ResponseEntity<byte[]> downloadCsvTemplate() {
        String csvContent = "Apartment,HouseNumber,ReadingDate,ReadingValueKl\n" +
                "AquaTrack Heights,A-101,2026-10-01,12.50\n" +
                "AquaTrack Heights,A-101,2026-10-08,13.10\n" +
                "AquaTrack Heights,A-101,2026-10-15,13.90\n" +
                "AquaTrack Heights,A-101,2026-10-22,14.20\n" +
                "AquaTrack Heights,A-102,2026-10-01,16.50\n" +
                "AquaTrack Heights,B-201,2026-10-01,11.20\n" +
                "AquaTrack Heights,B-202,2026-10-01,28.40\n" +
                "AquaTrack Heights,C-301,2026-10-01,10.90\n" +
                "AquaTrack Heights,D-401,2026-10-01,34.00\n";
        byte[] bytes = csvContent.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return org.springframework.http.ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"sample_meter_readings.csv\"")
                .contentType(org.springframework.http.MediaType.parseMediaType("text/csv"))
                .body(bytes);
    }

    @PutMapping("/usage-logs/{id}")
    public com.watermanagement.dto.WaterUsageLogDetailResponse updateUsageLog(
            @PathVariable("id") Long id,
            @Valid @RequestBody com.watermanagement.dto.UpdateUsageLogRequest request) {
        return usageLogService.updateUsageLog(id, request);
    }

    @DeleteMapping("/usage-logs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUsageLog(@PathVariable("id") Long id) {
        usageLogService.deleteUsageLog(id);
    }
}
