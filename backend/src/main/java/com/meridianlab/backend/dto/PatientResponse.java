package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.PatientStatus;
import java.time.LocalDate;

public record PatientResponse(
        Long id,
        String mrn,
        String name,
        Integer age,
        String gender,
        String phone,
        String email,
        String address,
        LocalDate registrationDate,
        String bloodGroup,
        String referringDoctor,
        LocalDate lastVisit,
        Integer activeTests,
        PatientStatus status,
        String notes
) {}
