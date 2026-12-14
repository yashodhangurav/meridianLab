package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.LabReportRequest;
import com.meridianlab.backend.dto.ReportResultItemRequest;
import com.meridianlab.backend.dto.ReportResultRequest;
import com.meridianlab.backend.dto.ReportResultResponse;
import com.meridianlab.backend.entity.*;
import com.meridianlab.backend.exception.ResourceInUseException;
import com.meridianlab.backend.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReferentialIntegrityServiceTest {

    @Mock
    private PatientRepository patientRepository;
    @Mock
    private DoctorRepository doctorRepository;
    @Mock
    private LabTestRepository labTestRepository;
    @Mock
    private AppointmentRepository appointmentRepository;
    @Mock
    private SampleRepository sampleRepository;
    @Mock
    private LabReportRepository labReportRepository;
    @Mock
    private ReportResultRepository reportResultRepository;

    @InjectMocks
    private PatientService patientService;

    @InjectMocks
    private DoctorService doctorService;

    @InjectMocks
    private LabTestService labTestService;

    @Test
    void deletePatientThrowsConflictWhenReferencedByAppointment() {
        when(patientRepository.existsById(1L)).thenReturn(true);
        when(appointmentRepository.existsByPatientId(1L)).thenReturn(true);

        assertThatThrownBy(() -> patientService.delete(1L))
                .isInstanceOf(ResourceInUseException.class)
                .hasMessageContaining("Cannot delete patient 1");

        verify(patientRepository, never()).deleteById(any());
    }

    @Test
    void deletePatientSucceedsWhenUnreferenced() {
        when(patientRepository.existsById(2L)).thenReturn(true);
        when(appointmentRepository.existsByPatientId(2L)).thenReturn(false);
        when(sampleRepository.existsByPatientId(2L)).thenReturn(false);
        when(labReportRepository.existsByPatientId(2L)).thenReturn(false);

        patientService.delete(2L);

        verify(patientRepository).deleteById(2L);
    }

    @Test
    void deleteDoctorThrowsConflictWhenReferencedByLabReport() {
        when(doctorRepository.existsById(3L)).thenReturn(true);
        when(appointmentRepository.existsByDoctorId(3L)).thenReturn(false);
        when(labReportRepository.existsByDoctorId(3L)).thenReturn(true);

        assertThatThrownBy(() -> doctorService.delete(3L))
                .isInstanceOf(ResourceInUseException.class)
                .hasMessageContaining("Cannot delete doctor 3");

        verify(doctorRepository, never()).deleteById(any());
    }

    @Test
    void deleteLabTestThrowsConflictWhenReferencedBySample() {
        when(labTestRepository.existsById(4L)).thenReturn(true);
        when(sampleRepository.existsByTestId(4L)).thenReturn(true);

        assertThatThrownBy(() -> labTestService.delete(4L))
                .isInstanceOf(ResourceInUseException.class)
                .hasMessageContaining("Cannot delete lab test 4");

        verify(labTestRepository, never()).deleteById(any());
    }

    @Test
    void reportResultServiceComputesDecimalStatusAndRejectsInvertedBounds() {
        ReportResultService resultService = new ReportResultService(reportResultRepository, labReportRepository);
        LabReportEntity report = new LabReportEntity();
        report.setId(10L);
        report.setReportCode("REP-TEST");

        when(labReportRepository.findById(10L)).thenReturn(Optional.of(report));
        when(reportResultRepository.save(any(ReportResultEntity.class)))
                .thenAnswer(inv -> {
                    ReportResultEntity saved = inv.getArgument(0);
                    saved.setId(99L);
                    return saved;
                });

        ReportResultRequest highRequest = new ReportResultRequest(
                10L,
                "Fasting Glucose",
                new BigDecimal("118.50"),
                "mg/dL",
                "70 - 99",
                new BigDecimal("70.00"),
                new BigDecimal("99.00"),
                null
        );

        ReportResultResponse created = resultService.create(highRequest);
        assertThat(created.id()).isEqualTo(99L);
        assertThat(created.resultStatus()).isEqualTo(ResultStatus.HIGH);

        ReportResultRequest invalidBounds = new ReportResultRequest(
                10L,
                "Sodium",
                new BigDecimal("140.0"),
                "mmol/L",
                "135 - 145",
                new BigDecimal("145.0"),
                new BigDecimal("135.0"),
                null
        );
        assertThatThrownBy(() -> resultService.create(invalidBounds))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("refMin cannot be greater than refMax");
    }

    @Test
    void labReportDeleteBlockedWhenReportResultsExistAndCreateSavesSeparateResults() {
        ReportResultService resultService = new ReportResultService(reportResultRepository, labReportRepository);
        PatientService pSvc = mock(PatientService.class);
        DoctorService dSvc = mock(DoctorService.class);
        LabReportService reportService = new LabReportService(
                labReportRepository, reportResultRepository, pSvc, dSvc, resultService
        );

        when(labReportRepository.existsById(5L)).thenReturn(true);
        when(reportResultRepository.countByReportId(5L)).thenReturn(2L);

        assertThatThrownBy(() -> reportService.delete(5L))
                .isInstanceOf(ResourceInUseException.class)
                .hasMessageContaining("2 report result(s) reference it");

        PatientEntity patient = new PatientEntity();
        patient.setId(1L);
        patient.setName("Aria Chen");
        patient.setMrn("MRN-1001");
        DoctorEntity doctor = new DoctorEntity();
        doctor.setId(2L);
        doctor.setName("Dr. Kavita Patel");
        doctor.setSpecialization("Pathology");

        when(pSvc.getEntityById(1L)).thenReturn(patient);
        when(dSvc.getEntityById(2L)).thenReturn(doctor);
        when(labReportRepository.save(any(LabReportEntity.class))).thenAnswer(inv -> {
            LabReportEntity r = inv.getArgument(0);
            r.setId(20L);
            return r;
        });
        when(reportResultRepository.save(any(ReportResultEntity.class))).thenAnswer(inv -> {
            ReportResultEntity res = inv.getArgument(0);
            res.setId(30L);
            return res;
        });

        LabReportRequest req = new LabReportRequest(
                null, 1L, 2L, LocalDate.of(2026, 12, 11),
                ReportStatus.PENDING, "CBC", "M. Rivera", "Routine panel",
                List.of(new ReportResultItemRequest(
                        "Hemoglobin", new BigDecimal("14.20"), "g/dL", "12.0 - 16.0",
                        null, null, null
                ))
        );

        var response = reportService.create(req);
        assertThat(response.id()).isEqualTo(20L);
        assertThat(response.results()).hasSize(1);
        assertThat(response.results().getFirst().testParameter()).isEqualTo("Hemoglobin");
        assertThat(response.results().getFirst().resultStatus()).isEqualTo(ResultStatus.NORMAL);
    }
}
