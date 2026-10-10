package com.watermanagement.controller;

import com.watermanagement.dto.*;
import com.watermanagement.service.MeterService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class MeterController {

    private final MeterService meterService;

    public MeterController(MeterService meterService) {
        this.meterService = meterService;
    }

    @PostMapping("/households/{id}/meters")
    @ResponseStatus(HttpStatus.CREATED)
    public WaterMeterResponse configureMeter(@PathVariable("id") Long householdId, @Valid @RequestBody WaterMeterRequest request) {
        return meterService.configureMeter(householdId, request);
    }
}
