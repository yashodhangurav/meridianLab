package com.meridianlab.backend.dto;

public record DashboardSummaryResponse(
        long totalPatients,
        long totalDoctors,
        long totalLabTests,
        long totalAppointments,
        long totalSamples,
        long activeSamples,
        long totalReports,
        long pendingReports,
        long verifiedReports,
        long criticalReports
) {}
