package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.ReportStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record LabReportResponse(
        Long id,
        String reportCode,
        Long patientId,
        String patientName,
        String patientMrn,
        Long doctorId,
        String doctorName,
        String doctorSpecialization,
        LocalDate reportDate,
        ReportStatus verificationStatus,
        String panelName,
        String technicianName,
        LocalDateTime verifiedAt,
        String clinicalNote,
        List<ReportResultResponse> results
) {}
