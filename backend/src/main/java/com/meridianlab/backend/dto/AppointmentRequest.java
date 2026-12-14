package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.AppointmentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record AppointmentRequest(
        @Size(max = 32, message = "Appointment code must be at most 32 characters") String appointmentCode,
        @NotNull(message = "Patient ID is required") Long patientId,
        @NotNull(message = "Doctor ID is required") Long doctorId,
        @NotNull(message = "Appointment date is required") LocalDateTime appointmentDate,
        AppointmentStatus status,
        @Size(max = 500) String reason
) {}
