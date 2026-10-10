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
}
