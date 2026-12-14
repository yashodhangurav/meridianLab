package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.AppointmentRequest;
import com.meridianlab.backend.dto.AppointmentResponse;
import com.meridianlab.backend.entity.AppointmentEntity;
import com.meridianlab.backend.entity.AppointmentStatus;
import com.meridianlab.backend.entity.DoctorEntity;
import com.meridianlab.backend.entity.PatientEntity;
import com.meridianlab.backend.exception.DuplicateResourceException;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientService patientService;
    private final DoctorService doctorService;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientService patientService,
            DoctorService doctorService
    ) {
        this.appointmentRepository = appointmentRepository;
        this.patientService = patientService;
        this.doctorService = doctorService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> findAll(Long patientId, Long doctorId, AppointmentStatus status) {
        List<AppointmentEntity> list;
        if (patientId != null) {
            list = appointmentRepository.findByPatientIdOrderByAppointmentDateDesc(patientId);
        } else if (doctorId != null) {
            list = appointmentRepository.findByDoctorIdOrderByAppointmentDateDesc(doctorId);
        } else if (status != null) {
            list = appointmentRepository.findByStatusOrderByAppointmentDateDesc(status);
        } else {
            list = appointmentRepository.findAllByOrderByAppointmentDateDesc();
        }
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse findById(Long id) {
        AppointmentEntity entity = appointmentRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
        return toResponse(entity);
    }

    @Transactional
    public AppointmentResponse create(AppointmentRequest request) {
        String code = resolveCode(request.appointmentCode());
        if (appointmentRepository.existsByAppointmentCode(code)) {
            throw new DuplicateResourceException("Appointment already exists with code: " + code);
        }

        PatientEntity patient = patientService.getEntityById(request.patientId());
        DoctorEntity doctor = doctorService.getEntityById(request.doctorId());

        AppointmentEntity entity = new AppointmentEntity();
        entity.setAppointmentCode(code);
        entity.setPatient(patient);
        entity.setDoctor(doctor);
        entity.setAppointmentDate(request.appointmentDate());
        entity.setStatus(request.status() != null ? request.status() : AppointmentStatus.SCHEDULED);
        entity.setReason(request.reason() != null ? request.reason().trim() : null);

        return toResponse(appointmentRepository.save(entity));
    }

    @Transactional
    public AppointmentResponse update(Long id, AppointmentRequest request) {
        AppointmentEntity entity = appointmentRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));

        if (request.appointmentCode() != null && !request.appointmentCode().isBlank()) {
            String code = request.appointmentCode().trim().toUpperCase();
            if (!code.equalsIgnoreCase(entity.getAppointmentCode())
                    && appointmentRepository.existsByAppointmentCode(code)) {
                throw new DuplicateResourceException("Another appointment already uses code: " + code);
            }
            entity.setAppointmentCode(code);
        }

        PatientEntity patient = patientService.getEntityById(request.patientId());
        DoctorEntity doctor = doctorService.getEntityById(request.doctorId());

        entity.setPatient(patient);
        entity.setDoctor(doctor);
        entity.setAppointmentDate(request.appointmentDate());
        if (request.status() != null) {
            entity.setStatus(request.status());
        }
        entity.setReason(request.reason() != null ? request.reason().trim() : entity.getReason());

        return toResponse(appointmentRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!appointmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Appointment not found with id: " + id);
        }
        appointmentRepository.deleteById(id);
    }

    private String resolveCode(String requestedCode) {
        if (requestedCode != null && !requestedCode.isBlank()) {
            return requestedCode.trim().toUpperCase();
        }
        return "APT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private AppointmentResponse toResponse(AppointmentEntity entity) {
        PatientEntity patient = entity.getPatient();
        DoctorEntity doctor = entity.getDoctor();
        return new AppointmentResponse(
                entity.getId(),
                entity.getAppointmentCode(),
                patient.getId(),
                patient.getName(),
                patient.getMrn(),
                doctor.getId(),
                doctor.getName(),
                doctor.getSpecialization(),
                entity.getAppointmentDate(),
                entity.getStatus(),
                entity.getReason()
        );
    }
}
