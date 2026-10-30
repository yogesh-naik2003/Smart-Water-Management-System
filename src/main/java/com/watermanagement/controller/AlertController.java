package com.watermanagement.controller;

import com.watermanagement.dto.AlertResponse;
import com.watermanagement.repository.AlertRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertRepository alertRepository;

    public AlertController(AlertRepository alertRepository) {
        this.alertRepository = alertRepository;
    }

    @GetMapping
    public List<AlertResponse> getAllAlerts() {
        return alertRepository.findAll().stream()
            .map(a -> new AlertResponse(a.getId(), a.getAlertType(), a.getMessage(), a.isResolved(), a.getCreatedAt()))
            .collect(Collectors.toList());
    }

    @org.springframework.web.bind.annotation.PatchMapping("/{id}/resolve")
    public AlertResponse resolveAlert(@org.springframework.web.bind.annotation.PathVariable Long id) {
        com.watermanagement.entity.Alert alert = alertRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Alert not found"));
        alert.setResolved(true);
        alert = alertRepository.save(alert);
        return new AlertResponse(alert.getId(), alert.getAlertType(), alert.getMessage(), alert.isResolved(), alert.getCreatedAt());
    }

    @org.springframework.web.bind.annotation.PutMapping("/{id}/resolve")
    public AlertResponse resolveAlertPut(@org.springframework.web.bind.annotation.PathVariable Long id) {
        return resolveAlert(id);
    }
}
