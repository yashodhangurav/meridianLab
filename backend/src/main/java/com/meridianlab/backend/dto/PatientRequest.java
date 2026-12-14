package com.meridianlab.backend.dto;

import com.meridianlab.backend.entity.PatientStatus;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record PatientRequest(
        @Size(max = 32, message = "MRN must be at most 32 characters") String mrn,
        @NotBlank(message = "Patient name is required") @Size(max = 120) String name,
        @NotNull(message = "Age is required") @Min(value = 0, message = "Age must be at least 0") @Max(value = 150, message = "Age must be at most 150") Integer age,
        @NotBlank(message = "Gender is required") @Size(max = 24) String gender,
        @NotBlank(message = "Phone number is required") @Size(max = 32) String phone,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") @Size(max = 140) String email,
        @NotBlank(message = "Address is required") @Size(max = 255) String address,
        @PastOrPresent(message = "Registration date cannot be in the future") LocalDate registrationDate,
        @Size(max = 12) String bloodGroup,
        @Size(max = 140) String referringDoctor,
        PatientStatus status,
        @Size(max = 1000) String notes
) {}
