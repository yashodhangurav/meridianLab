package com.meridianlab.backend.repository;

import com.meridianlab.backend.entity.AppointmentEntity;
import com.meridianlab.backend.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<AppointmentEntity, Long> {

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<AppointmentEntity> findAllByOrderByAppointmentDateDesc();

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<AppointmentEntity> findByPatientIdOrderByAppointmentDateDesc(Long patientId);

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<AppointmentEntity> findByDoctorIdOrderByAppointmentDateDesc(Long doctorId);

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<AppointmentEntity> findByStatusOrderByAppointmentDateDesc(AppointmentStatus status);

    @EntityGraph(attributePaths = {"patient", "doctor"})
    Optional<AppointmentEntity> findWithDetailsById(Long id);

    boolean existsByAppointmentCode(String appointmentCode);
    boolean existsByPatientId(Long patientId);
    boolean existsByDoctorId(Long doctorId);
}
