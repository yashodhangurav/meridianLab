package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.TestCategory;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record LabTestRequest(
        @Size(max = 32, message = "Test code must be at most 32 characters") String code,
        @NotBlank(message = "Test name is required") @Size(max = 160) String name,
        @NotNull(message = "Category is required") TestCategory category,
        @Size(max = 1000) String description,
        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.00", message = "Price must be zero or positive")
        @Digits(integer = 8, fraction = 2, message = "Price must have up to 8 integer digits and 2 decimals")
        BigDecimal price,
        @NotBlank(message = "Normal reference information is required") @Size(max = 255) String normalReferenceInfo,
        @Size(max = 120) String sampleType,
        @Size(max = 40) String turnaroundTime,
        Boolean active
) {}
