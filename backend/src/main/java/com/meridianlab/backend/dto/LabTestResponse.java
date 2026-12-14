package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.TestCategory;
import java.math.BigDecimal;

public record LabTestResponse(
        Long id,
        String code,
        String name,
        TestCategory category,
        String description,
        BigDecimal price,
        String normalReferenceInfo,
        String sampleType,
        String turnaroundTime,
        Boolean active
) {}
