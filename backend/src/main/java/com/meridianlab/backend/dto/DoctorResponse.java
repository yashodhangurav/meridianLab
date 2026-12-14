package com.meridianlab.backend.dto;

import java.time.LocalDate;

public record DoctorResponse(
        Long id,
        String licenseNumber,
        String name,
        String specialization,
        String department,
        String phone,
        String email,
        String qualification,
        Boolean active,
        LocalDate joinedDate
) {}
