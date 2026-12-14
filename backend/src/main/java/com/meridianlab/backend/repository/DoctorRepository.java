package com.meridianlab.backend.repository;

import com.meridianlab.backend.entity.DoctorEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoctorRepository extends JpaRepository<DoctorEntity, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    boolean existsByLicenseNumber(String licenseNumber);
    boolean existsByLicenseNumberAndIdNot(String licenseNumber, Long id);
    List<DoctorEntity> findBySpecializationIgnoreCase(String specialization);
    List<DoctorEntity> findByNameContainingIgnoreCaseOrSpecializationContainingIgnoreCase(
            String name, String specialization
    );
}
