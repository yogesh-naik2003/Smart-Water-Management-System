package com.watermanagement.controller;

import com.watermanagement.entity.SystemSetting;
import com.watermanagement.repository.SystemSettingRepository;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
public class SettingController {

    private final SystemSettingRepository settingRepository;

    public SettingController(SystemSettingRepository settingRepository) {
        this.settingRepository = settingRepository;
    }

    @GetMapping
    public Map<String, String> getSettings() {
        Map<String, String> result = new HashMap<>();
        for (SystemSetting s : settingRepository.findAll()) {
            result.put(s.getSettingKey(), s.getSettingValue());
        }
        result.putIfAbsent("apartmentName", "AquaTrack Smart Living");
        result.putIfAbsent("adminEmail", "admin@aquatrack.com");
        result.putIfAbsent("emailAlerts", "true");
        return result;
    }

    @PostMapping
    public Map<String, String> updateSettings(@RequestBody Map<String, String> settings) {
        for (Map.Entry<String, String> entry : settings.entrySet()) {
            settingRepository.save(new SystemSetting(entry.getKey(), entry.getValue()));
        }
        return getSettings();
    }
}
