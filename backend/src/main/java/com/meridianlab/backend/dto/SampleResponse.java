package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.SampleStatus;
import java.time.LocalDateTime;

public record SampleResponse(
        Long id,
        String sampleBarcode,
        Long patientId,
        String patientName,
        String patientMrn,
        Long testId,
        String testCode,
        String testName,
        LocalDateTime collectionDate,
        String sampleType,
        SampleStatus status,
        String collectedBy,
        String priority,
        String notes
) {}
