package com.meridianlab.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LabSettingsRequest(
        @NotBlank(message = "Lab name is required") String labName,
        @NotBlank(message = "CLIA ID is required") String cliaId,
        @NotBlank(message = "Address is required") String address,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
        @NotBlank(message = "Director name is required") String directorName,
        @NotBlank(message = "Unit system is required") String unitSystem,
        @NotNull Boolean autoFlagAbnormal,
        @NotNull Boolean requireDualSignOff
) {}
