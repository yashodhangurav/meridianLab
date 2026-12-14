package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.PatientRequest;
import com.meridianlab.backend.dto.PatientResponse;
import com.meridianlab.backend.entity.PatientEntity;
import com.meridianlab.backend.entity.PatientStatus;
import com.meridianlab.backend.exception.DuplicateResourceException;
import com.meridianlab.backend.exception.ResourceInUseException;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.repository.AppointmentRepository;
import com.meridianlab.backend.repository.LabReportRepository;
import com.meridianlab.backend.repository.PatientRepository;
import com.meridianlab.backend.repository.SampleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final SampleRepository sampleRepository;
    private final LabReportRepository labReportRepository;

    public PatientService(
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository,
            SampleRepository sampleRepository,
            LabReportRepository labReportRepository
    ) {
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.sampleRepository = sampleRepository;
        this.labReportRepository = labReportRepository;
    }

    @Transactional(readOnly = true)
    public List<PatientResponse> findAll(String query, PatientStatus status) {
        List<PatientEntity> patients;
        if (query != null && !query.isBlank()) {
            String trimmed = query.trim();
            patients = patientRepository
                    .findByNameContainingIgnoreCaseOrMrnContainingIgnoreCaseOrEmailContainingIgnoreCase(
                            trimmed, trimmed, trimmed
                    );
            if (status != null) {
                patients = patients.stream().filter(p -> p.getStatus() == status).toList();
            }
        } else if (status != null) {
            patients = patientRepository.findByStatus(status);
        } else {
            patients = patientRepository.findAll();
        }
        return patients.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PatientResponse findById(Long id) {
        return toResponse(getEntityById(id));
    }

    @Transactional(readOnly = true)
    public PatientEntity getEntityById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
    }

    @Transactional
    public PatientResponse create(PatientRequest request) {
        String email = request.email().trim();
        if (patientRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Patient already exists with email: " + email);
        }

        String mrn = resolveMrn(request.mrn());
        if (patientRepository.existsByMrn(mrn)) {
            throw new DuplicateResourceException("Patient already exists with MRN: " + mrn);
        }

        PatientEntity entity = new PatientEntity();
        entity.setMrn(mrn);
        LocalDate regDate = request.registrationDate() != null ? request.registrationDate() : LocalDate.now();
        entity.setRegistrationDate(regDate);
        entity.setLastVisit(regDate);
        entity.setActiveTests(0);
        entity.setStatus(request.status() != null ? request.status() : PatientStatus.ACTIVE);
        applyFields(entity, request);

        return toResponse(patientRepository.save(entity));
    }

    @Transactional
    public PatientResponse update(Long id, PatientRequest request) {
        PatientEntity entity = getEntityById(id);

        String email = request.email().trim();
        if (patientRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateResourceException("Another patient already uses email: " + email);
        }

        if (request.mrn() != null && !request.mrn().isBlank()) {
            String requestedMrn = request.mrn().trim();
            if (!requestedMrn.equalsIgnoreCase(entity.getMrn()) && patientRepository.existsByMrn(requestedMrn)) {
                throw new DuplicateResourceException("Another patient already uses MRN: " + requestedMrn);
            }
            entity.setMrn(requestedMrn);
        }

        if (request.registrationDate() != null) {
            entity.setRegistrationDate(request.registrationDate());
        }
        if (request.status() != null) {
            entity.setStatus(request.status());
        }
        applyFields(entity, request);

        return toResponse(patientRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!patientRepository.existsById(id)) {
            throw new ResourceNotFoundException("Patient not found with id: " + id);
        }
        if (appointmentRepository.existsByPatientId(id)
                || sampleRepository.existsByPatientId(id)
                || labReportRepository.existsByPatientId(id)) {
            throw new ResourceInUseException(
                    "Cannot delete patient " + id + " because it is referenced by appointments, samples, or lab reports"
            );
        }
        patientRepository.deleteById(id);
    }

    private String resolveMrn(String requestedMrn) {
        if (requestedMrn != null && !requestedMrn.isBlank()) {
            return requestedMrn.trim();
        }
        return "MRN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private void applyFields(PatientEntity entity, PatientRequest request) {
        entity.setName(request.name().trim());
        entity.setAge(request.age());
        entity.setGender(request.gender().trim());
        entity.setPhone(request.phone().trim());
        entity.setEmail(request.email().trim());
        entity.setAddress(request.address().trim());
        entity.setBloodGroup(request.bloodGroup() != null ? request.bloodGroup().trim() : entity.getBloodGroup());
        entity.setReferringDoctor(
                request.referringDoctor() != null ? request.referringDoctor().trim() : entity.getReferringDoctor()
        );
        entity.setNotes(request.notes() != null ? request.notes().trim() : entity.getNotes());
    }

    private PatientResponse toResponse(PatientEntity entity) {
        return new PatientResponse(
                entity.getId(),
                entity.getMrn(),
                entity.getName(),
                entity.getAge(),
                entity.getGender(),
                entity.getPhone(),
                entity.getEmail(),
                entity.getAddress(),
                entity.getRegistrationDate(),
                entity.getBloodGroup(),
                entity.getReferringDoctor(),
                entity.getLastVisit(),
                entity.getActiveTests(),
                entity.getStatus(),
                entity.getNotes()
        );
    }
}
