package com.meridianlab.backend.repository;

import com.meridianlab.backend.entity.PatientEntity;
import com.meridianlab.backend.entity.PatientStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PatientRepository extends JpaRepository<PatientEntity, Long> {
    Optional<PatientEntity> findByMrn(String mrn);
    boolean existsByMrn(String mrn);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    List<PatientEntity> findByStatus(PatientStatus status);
    List<PatientEntity> findByNameContainingIgnoreCaseOrMrnContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String name, String mrn, String email
    );
}
