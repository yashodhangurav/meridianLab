package com.meridianlab.backend.dto;

public record LabSettingsResponse(
        Long id,
        String labName,
        String cliaId,
        String address,
        String email,
        String directorName,
        String unitSystem,
        Boolean autoFlagAbnormal,
        Boolean requireDualSignOff
) {}
