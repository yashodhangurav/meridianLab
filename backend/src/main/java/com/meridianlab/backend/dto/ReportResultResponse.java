package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.ResultStatus;
import java.math.BigDecimal;

public record ReportResultResponse(
        Long id,
        Long reportId,
        String reportCode,
        String testParameter,
        BigDecimal measuredValue,
        String unit,
        String referenceRange,
        BigDecimal refMin,
        BigDecimal refMax,
        ResultStatus resultStatus
) {}
