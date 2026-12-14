package com.meridianlab.backend.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record DoctorRequest(
        @Size(max = 48, message = "License number must be at most 48 characters") String licenseNumber,
        @NotBlank(message = "Doctor name is required") @Size(max = 120) String name,
        @NotBlank(message = "Specialization is required") @Size(max = 120) String specialization,
        @Size(max = 100) String department,
        @NotBlank(message = "Phone number is required") @Size(max = 32) String phone,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") @Size(max = 140) String email,
        @Size(max = 120) String qualification,
        Boolean active,
        @PastOrPresent(message = "Joined date cannot be in the future") LocalDate joinedDate
) {}
