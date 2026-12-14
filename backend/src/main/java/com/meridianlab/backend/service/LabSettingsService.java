package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.LabSettingsRequest;
import com.meridianlab.backend.dto.LabSettingsResponse;
import com.meridianlab.backend.entity.LabSettingsEntity;
import com.meridianlab.backend.repository.LabSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LabSettingsService {

    private final LabSettingsRepository settingsRepository;

    public LabSettingsService(LabSettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    @Transactional(readOnly = true)
    public LabSettingsResponse getSettings() {
        return settingsRepository.findAll().stream()
                .findFirst()
                .map(this::toResponse)
                .orElseGet(this::defaultResponse);
    }

    @Transactional
    public LabSettingsResponse updateSettings(LabSettingsRequest request) {
        LabSettingsEntity entity = settingsRepository.findAll().stream()
                .findFirst()
                .orElseGet(LabSettingsEntity::new);

        entity.setLabName(request.labName().trim());
        entity.setCliaId(request.cliaId().trim());
        entity.setAddress(request.address().trim());
        entity.setEmail(request.email().trim());
        entity.setDirectorName(request.directorName().trim());
        entity.setUnitSystem(request.unitSystem().trim());
        entity.setAutoFlagAbnormal(request.autoFlagAbnormal());
        entity.setRequireDualSignOff(request.requireDualSignOff());

        return toResponse(settingsRepository.save(entity));
    }

    private LabSettingsResponse toResponse(LabSettingsEntity entity) {
        return new LabSettingsResponse(
                entity.getId(),
                entity.getLabName(),
                entity.getCliaId(),
                entity.getAddress(),
                entity.getEmail(),
                entity.getDirectorName(),
                entity.getUnitSystem(),
                entity.getAutoFlagAbnormal(),
                entity.getRequireDualSignOff()
        );
    }

    private LabSettingsResponse defaultResponse() {
        return new LabSettingsResponse(
                null,
                "Meridian Lab",
                "",
                "",
                "",
                "",
                "Conventional",
                true,
                true
        );
    }
}
