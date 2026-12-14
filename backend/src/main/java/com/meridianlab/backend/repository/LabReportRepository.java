package com.meridianlab.backend.repository;

import com.meridianlab.backend.entity.LabReportEntity;
import com.meridianlab.backend.entity.ReportStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LabReportRepository extends JpaRepository<LabReportEntity, Long> {

    @EntityGraph(attributePaths = {"patient", "doctor", "results"})
    List<LabReportEntity> findAllByOrderByReportDateDescIdDesc();

    @EntityGraph(attributePaths = {"patient", "doctor", "results"})
    List<LabReportEntity> findByVerificationStatusOrderByReportDateDescIdDesc(ReportStatus verificationStatus);

    @EntityGraph(attributePaths = {"patient", "doctor", "results"})
    List<LabReportEntity> findByPatientIdOrderByReportDateDescIdDesc(Long patientId);

    @EntityGraph(attributePaths = {"patient", "doctor", "results"})
    List<LabReportEntity> findByDoctorIdOrderByReportDateDescIdDesc(Long doctorId);

    @EntityGraph(attributePaths = {"patient", "doctor", "results"})
    Optional<LabReportEntity> findWithDetailsById(Long id);

    boolean existsByReportCode(String reportCode);
    boolean existsByPatientId(Long patientId);
    boolean existsByDoctorId(Long doctorId);
    long countByVerificationStatus(ReportStatus verificationStatus);
    long countByVerificationStatusNot(ReportStatus verificationStatus);
}
