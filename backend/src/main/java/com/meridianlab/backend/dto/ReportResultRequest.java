package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.ResultStatus;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ReportResultRequest(
        @NotNull(message = "Report ID is required") Long reportId,
        @NotBlank(message = "Test parameter is required") @Size(max = 120) String testParameter,
        @NotNull(message = "Measured value is required")
        @Digits(integer = 10, fraction = 4, message = "Measured value supports up to 10 integer digits and 4 decimals")
        BigDecimal measuredValue,
        @NotBlank(message = "Unit is required") @Size(max = 32) String unit,
        @NotBlank(message = "Reference range is required") @Size(max = 80) String referenceRange,
        @Digits(integer = 10, fraction = 4) BigDecimal refMin,
        @Digits(integer = 10, fraction = 4) BigDecimal refMax,
        ResultStatus resultStatus
) {}
