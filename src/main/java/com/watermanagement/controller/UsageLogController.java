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
}
