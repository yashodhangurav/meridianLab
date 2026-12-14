package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.AppointmentStatus;
import java.time.LocalDateTime;

public record AppointmentResponse(
        Long id,
        String appointmentCode,
        Long patientId,
        String patientName,
        String patientMrn,
        Long doctorId,
        String doctorName,
        String doctorSpecialization,
        LocalDateTime appointmentDate,
        AppointmentStatus status,
        String reason
) {}
