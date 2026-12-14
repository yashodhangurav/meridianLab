package com.meridianlab.backend.controller;

import com.meridianlab.backend.dto.LabSettingsRequest;
import com.meridianlab.backend.dto.LabSettingsResponse;
import com.meridianlab.backend.service.LabSettingsService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class LabSettingsController {

    private final LabSettingsService settingsService;

    public LabSettingsController(LabSettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public LabSettingsResponse get() {
        return settingsService.getSettings();
    }

    @PutMapping
    public LabSettingsResponse update(@Valid @RequestBody LabSettingsRequest request) {
        return settingsService.updateSettings(request);
    }
}
