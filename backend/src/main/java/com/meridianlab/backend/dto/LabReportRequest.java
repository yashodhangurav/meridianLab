package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.ReportStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record LabReportRequest(
        @Size(max = 40, message = "Report code must be at most 40 characters") String reportCode,
        @NotNull(message = "Patient ID is required") Long patientId,
        @NotNull(message = "Doctor ID is required") Long doctorId,
        @PastOrPresent(message = "Report date cannot be in the future") LocalDate reportDate,
        ReportStatus verificationStatus,
        @Size(max = 180) String panelName,
        @Size(max = 140) String technicianName,
        @Size(max = 1200) String clinicalNote,
        @Valid List<ReportResultItemRequest> results
) {}
