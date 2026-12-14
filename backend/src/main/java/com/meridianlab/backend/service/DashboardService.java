package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.DashboardSummaryResponse;
import com.meridianlab.backend.entity.ReportStatus;
import com.meridianlab.backend.entity.SampleStatus;
import com.meridianlab.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final LabTestRepository labTestRepository;
    private final AppointmentRepository appointmentRepository;
    private final SampleRepository sampleRepository;
    private final LabReportRepository reportRepository;

    public DashboardService(
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            LabTestRepository labTestRepository,
            AppointmentRepository appointmentRepository,
            SampleRepository sampleRepository,
            LabReportRepository reportRepository
    ) {
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.labTestRepository = labTestRepository;
        this.appointmentRepository = appointmentRepository;
        this.sampleRepository = sampleRepository;
        this.reportRepository = reportRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        long totalPatients = patientRepository.count();
        long totalDoctors = doctorRepository.count();
        long totalLabTests = labTestRepository.count();
        long totalAppointments = appointmentRepository.count();
        long totalSamples = sampleRepository.count();
        long activeSamples = sampleRepository.countByStatusNot(SampleStatus.VERIFIED);
        long totalReports = reportRepository.count();
        long pendingReports = reportRepository.countByVerificationStatusNot(ReportStatus.VERIFIED);
        long verifiedReports = reportRepository.countByVerificationStatus(ReportStatus.VERIFIED);
        long criticalReports = reportRepository.countByVerificationStatus(ReportStatus.CRITICAL);

        return new DashboardSummaryResponse(
                totalPatients,
                totalDoctors,
                totalLabTests,
                totalAppointments,
                totalSamples,
                activeSamples,
                totalReports,
                pendingReports,
                verifiedReports,
                criticalReports
        );
    }
}
