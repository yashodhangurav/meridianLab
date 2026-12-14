package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.SampleStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record SampleRequest(
        @Size(max = 40, message = "Sample barcode must be at most 40 characters") String sampleBarcode,
        @NotNull(message = "Patient ID is required") Long patientId,
        @NotNull(message = "Test ID is required") Long testId,
        LocalDateTime collectionDate,
        @NotBlank(message = "Sample type is required") @Size(max = 120) String sampleType,
        SampleStatus status,
        @Size(max = 120) String collectedBy,
        @Size(max = 24) String priority,
        @Size(max = 500) String notes
) {}
