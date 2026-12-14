package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.DoctorRequest;
import com.meridianlab.backend.dto.DoctorResponse;
import com.meridianlab.backend.entity.DoctorEntity;
import com.meridianlab.backend.exception.DuplicateResourceException;
import com.meridianlab.backend.exception.ResourceInUseException;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.repository.AppointmentRepository;
import com.meridianlab.backend.repository.DoctorRepository;
import com.meridianlab.backend.repository.LabReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final LabReportRepository labReportRepository;

    public DoctorService(
            DoctorRepository doctorRepository,
            AppointmentRepository appointmentRepository,
            LabReportRepository labReportRepository
    ) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.labReportRepository = labReportRepository;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> findAll(String query) {
        List<DoctorEntity> doctors = (query != null && !query.isBlank())
                ? doctorRepository.findByNameContainingIgnoreCaseOrSpecializationContainingIgnoreCase(
                        query.trim(), query.trim()
                )
                : doctorRepository.findAll();
        return doctors.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DoctorResponse findById(Long id) {
        return toResponse(getEntityById(id));
    }

    @Transactional(readOnly = true)
    public DoctorEntity getEntityById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
    }

    @Transactional
    public DoctorResponse create(DoctorRequest request) {
        String email = request.email().trim();
        if (doctorRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Doctor already exists with email: " + email);
        }

        String license = resolveLicense(request.licenseNumber());
        if (doctorRepository.existsByLicenseNumber(license)) {
            throw new DuplicateResourceException("Doctor already exists with license number: " + license);
        }

        DoctorEntity entity = new DoctorEntity();
        entity.setLicenseNumber(license);
        entity.setJoinedDate(request.joinedDate() != null ? request.joinedDate() : LocalDate.now());
        entity.setActive(request.active() != null ? request.active() : Boolean.TRUE);
        applyFields(entity, request);

        return toResponse(doctorRepository.save(entity));
    }

    @Transactional
    public DoctorResponse update(Long id, DoctorRequest request) {
        DoctorEntity entity = getEntityById(id);

        String email = request.email().trim();
        if (doctorRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateResourceException("Another doctor already uses email: " + email);
        }

        if (request.licenseNumber() != null && !request.licenseNumber().isBlank()) {
            String license = request.licenseNumber().trim();
            if (doctorRepository.existsByLicenseNumberAndIdNot(license, id)) {
                throw new DuplicateResourceException("Another doctor already uses license number: " + license);
            }
            entity.setLicenseNumber(license);
        }

        if (request.joinedDate() != null) {
            entity.setJoinedDate(request.joinedDate());
        }
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        applyFields(entity, request);

        return toResponse(doctorRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!doctorRepository.existsById(id)) {
            throw new ResourceNotFoundException("Doctor not found with id: " + id);
        }
        if (appointmentRepository.existsByDoctorId(id) || labReportRepository.existsByDoctorId(id)) {
            throw new ResourceInUseException(
                    "Cannot delete doctor " + id + " because it is referenced by appointments or lab reports"
            );
        }
        doctorRepository.deleteById(id);
    }

    private String resolveLicense(String requestedLicense) {
        if (requestedLicense != null && !requestedLicense.isBlank()) {
            return requestedLicense.trim();
        }
        return "DOC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private void applyFields(DoctorEntity entity, DoctorRequest request) {
        entity.setName(request.name().trim());
        entity.setSpecialization(request.specialization().trim());
        entity.setDepartment(request.department() != null ? request.department().trim() : null);
        entity.setPhone(request.phone().trim());
        entity.setEmail(request.email().trim());
        entity.setQualification(request.qualification() != null ? request.qualification().trim() : null);
    }

    private DoctorResponse toResponse(DoctorEntity entity) {
        return new DoctorResponse(
                entity.getId(),
                entity.getLicenseNumber(),
                entity.getName(),
                entity.getSpecialization(),
                entity.getDepartment(),
                entity.getPhone(),
                entity.getEmail(),
                entity.getQualification(),
                entity.getActive(),
                entity.getJoinedDate()
        );
    }
}
