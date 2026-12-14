package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.LabReportRequest;
import com.meridianlab.backend.dto.LabReportResponse;
import com.meridianlab.backend.dto.ReportResultItemRequest;
import com.meridianlab.backend.dto.ReportResultResponse;
import com.meridianlab.backend.entity.*;
import com.meridianlab.backend.exception.DuplicateResourceException;
import com.meridianlab.backend.exception.ResourceInUseException;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.repository.LabReportRepository;
import com.meridianlab.backend.repository.ReportResultRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class LabReportService {

    private final LabReportRepository reportRepository;
    private final ReportResultRepository resultRepository;
    private final PatientService patientService;
    private final DoctorService doctorService;
    private final ReportResultService reportResultService;

    public LabReportService(
            LabReportRepository reportRepository,
            ReportResultRepository resultRepository,
            PatientService patientService,
            DoctorService doctorService,
            ReportResultService reportResultService
    ) {
        this.reportRepository = reportRepository;
        this.resultRepository = resultRepository;
        this.patientService = patientService;
        this.doctorService = doctorService;
        this.reportResultService = reportResultService;
    }

    @Transactional(readOnly = true)
    public List<LabReportResponse> findAll(Long patientId, Long doctorId, ReportStatus status) {
        List<LabReportEntity> reports;
        if (patientId != null) {
            reports = reportRepository.findByPatientIdOrderByReportDateDescIdDesc(patientId);
        } else if (doctorId != null) {
            reports = reportRepository.findByDoctorIdOrderByReportDateDescIdDesc(doctorId);
        } else if (status != null) {
            reports = reportRepository.findByVerificationStatusOrderByReportDateDescIdDesc(status);
        } else {
            reports = reportRepository.findAllByOrderByReportDateDescIdDesc();
        }
        return reports.stream().map(r -> toResponse(r, r.getResults())).toList();
    }

    @Transactional(readOnly = true)
    public LabReportResponse findById(Long id) {
        LabReportEntity report = reportRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lab report not found with id: " + id));
        return toResponse(report, report.getResults());
    }

    @Transactional
    public LabReportResponse create(LabReportRequest request) {
        String code = resolveCode(request.reportCode());
        if (reportRepository.existsByReportCode(code)) {
            throw new DuplicateResourceException("Lab report already exists with code: " + code);
        }

        PatientEntity patient = patientService.getEntityById(request.patientId());
        DoctorEntity doctor = doctorService.getEntityById(request.doctorId());

        LabReportEntity report = new LabReportEntity();
        report.setReportCode(code);
        report.setPatient(patient);
        report.setDoctor(doctor);
        report.setReportDate(request.reportDate() != null ? request.reportDate() : LocalDate.now());
        report.setPanelName(request.panelName() != null ? request.panelName().trim() : null);
        report.setTechnicianName(request.technicianName() != null ? request.technicianName().trim() : null);
        report.setClinicalNote(request.clinicalNote() != null ? request.clinicalNote().trim() : null);

        ReportStatus status = request.verificationStatus() != null
                ? request.verificationStatus()
                : ReportStatus.PENDING;
        report.setVerificationStatus(status);
        if (status == ReportStatus.VERIFIED) {
            report.setVerifiedAt(LocalDateTime.now());
        }

        LabReportEntity savedReport = reportRepository.save(report);

        List<ReportResultEntity> savedResults = new ArrayList<>();
        if (request.results() != null) {
            for (ReportResultItemRequest item : request.results()) {
                ReportResultEntity savedResult = reportResultService.createForReport(savedReport, item);
                savedResults.add(savedResult);
                if (savedResult.getResultStatus() == ResultStatus.CRITICAL
                        && savedReport.getVerificationStatus() == ReportStatus.PENDING) {
                    savedReport.setVerificationStatus(ReportStatus.CRITICAL);
                }
            }
            if (savedReport.getVerificationStatus() == ReportStatus.CRITICAL) {
                savedReport = reportRepository.save(savedReport);
            }
        }

        return toResponse(savedReport, savedResults);
    }

    @Transactional
    public LabReportResponse update(Long id, LabReportRequest request) {
        LabReportEntity report = reportRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lab report not found with id: " + id));

        if (request.reportCode() != null && !request.reportCode().isBlank()) {
            String code = request.reportCode().trim().toUpperCase();
            if (!code.equalsIgnoreCase(report.getReportCode()) && reportRepository.existsByReportCode(code)) {
                throw new DuplicateResourceException("Another lab report already uses code: " + code);
            }
            report.setReportCode(code);
        }

        PatientEntity patient = patientService.getEntityById(request.patientId());
        DoctorEntity doctor = doctorService.getEntityById(request.doctorId());

        report.setPatient(patient);
        report.setDoctor(doctor);
        if (request.reportDate() != null) {
            report.setReportDate(request.reportDate());
        }
        if (request.panelName() != null) {
            report.setPanelName(request.panelName().trim());
        }
        if (request.technicianName() != null) {
            report.setTechnicianName(request.technicianName().trim());
        }
        if (request.clinicalNote() != null) {
            report.setClinicalNote(request.clinicalNote().trim());
        }
        if (request.verificationStatus() != null) {
            report.setVerificationStatus(request.verificationStatus());
            if (request.verificationStatus() == ReportStatus.VERIFIED && report.getVerifiedAt() == null) {
                report.setVerifiedAt(LocalDateTime.now());
            } else if (request.verificationStatus() != ReportStatus.VERIFIED) {
                report.setVerifiedAt(null);
            }
        }

        LabReportEntity saved = reportRepository.save(report);
        return toResponse(saved, saved.getResults());
    }

    @Transactional
    public LabReportResponse verifyReport(Long id) {
        LabReportEntity report = reportRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lab report not found with id: " + id));
        report.setVerificationStatus(ReportStatus.VERIFIED);
        report.setVerifiedAt(LocalDateTime.now());
        LabReportEntity saved = reportRepository.save(report);
        return toResponse(saved, saved.getResults());
    }

    @Transactional
    public void delete(Long id) {
        if (!reportRepository.existsById(id)) {
            throw new ResourceNotFoundException("Lab report not found with id: " + id);
        }
        long resultCount = resultRepository.countByReportId(id);
        if (resultCount > 0) {
            throw new ResourceInUseException(
                    "Cannot delete lab report " + id + " because " + resultCount
                            + " report result(s) reference it. Delete those results first."
            );
        }
        reportRepository.deleteById(id);
    }

    private String resolveCode(String requestedCode) {
        if (requestedCode != null && !requestedCode.isBlank()) {
            return requestedCode.trim().toUpperCase();
        }
        return "REP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private LabReportResponse toResponse(LabReportEntity entity, List<ReportResultEntity> resultEntities) {
        PatientEntity patient = entity.getPatient();
        DoctorEntity doctor = entity.getDoctor();
        List<ReportResultResponse> results = resultEntities == null
                ? List.of()
                : resultEntities.stream().map(reportResultService::toResponse).toList();

        return new LabReportResponse(
                entity.getId(),
                entity.getReportCode(),
                patient.getId(),
                patient.getName(),
                patient.getMrn(),
                doctor.getId(),
                doctor.getName(),
                doctor.getSpecialization(),
                entity.getReportDate(),
                entity.getVerificationStatus(),
                entity.getPanelName(),
                entity.getTechnicianName(),
                entity.getVerifiedAt(),
                entity.getClinicalNote(),
                results
        );
    }
}
