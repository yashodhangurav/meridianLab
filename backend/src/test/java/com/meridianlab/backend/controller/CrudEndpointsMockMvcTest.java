package com.meridianlab.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.meridianlab.backend.dto.*;
import com.meridianlab.backend.entity.*;
import com.meridianlab.backend.exception.GlobalExceptionHandler;
import com.meridianlab.backend.exception.ResourceInUseException;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class CrudEndpointsMockMvcTest {

    @Mock private PatientService patientService;
    @Mock private DoctorService doctorService;
    @Mock private LabTestService labTestService;
    @Mock private AppointmentService appointmentService;
    @Mock private SampleService sampleService;
    @Mock private LabReportService labReportService;
    @Mock private ReportResultService reportResultService;

    private ObjectMapper objectMapper;
    private MappingJackson2HttpMessageConverter jacksonConverter;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper()
                .registerModule(new JavaTimeModule())
                .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        jacksonConverter = new MappingJackson2HttpMessageConverter(objectMapper);
    }

    private MockMvc mvc(Object controller) {
        return MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(jacksonConverter)
                .build();
    }

    @Test
    void patientCrudAndConflictHandling() throws Exception {
        MockMvc mockMvc = mvc(new PatientController(patientService));
        PatientResponse sample = new PatientResponse(
                1L, "MRN-1001", "Aarav Kulkarni", 34, "Male",
                "+1-555-0101", "aarav@example.com", "220 Oak St, Berkeley, CA",
                LocalDate.of(2026, 12, 11), "O+", "Dr. Patel",
                LocalDate.of(2026, 12, 11), 0, PatientStatus.ACTIVE, ""
        );
        when(patientService.create(any())).thenReturn(sample);
        when(patientService.findAll(null, null)).thenReturn(List.of(sample));
        when(patientService.update(eq(1L), any())).thenReturn(sample);
        doThrow(new ResourceInUseException("Referenced")).when(patientService).delete(1L);

        PatientRequest validReq = new PatientRequest(
                null, "Aarav Kulkarni", 34, "Male", "+1-555-0101",
                "aarav@example.com", "220 Oak St, Berkeley, CA",
                LocalDate.of(2026, 12, 11), null, null, null, null
        );

        mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Aarav Kulkarni"));

        mockMvc.perform(get("/api/patients"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1));

        mockMvc.perform(put("/api/patients/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validReq)))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/patients/1"))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists());
    }

    @Test
    void doctorAndLabTestCrudEndpoints() throws Exception {
        MockMvc doctorMvc = mvc(new DoctorController(doctorService));
        DoctorResponse doc = new DoctorResponse(
                1L, "DOC-101", "Dr. Kavita Patel", "Clinical Pathology",
                "Pathology", "+1-555-0199", "k.patel@meridianlab.org",
                "MD, FCAP", true, LocalDate.of(2026, 1, 10)
        );
        when(doctorService.create(any())).thenReturn(doc);
        when(doctorService.findById(99L)).thenThrow(new ResourceNotFoundException("Missing"));

        DoctorRequest docReq = new DoctorRequest(
                "DOC-101", "Dr. Kavita Patel", "Clinical Pathology",
                "Pathology", "+1-555-0199", "k.patel@meridianlab.org",
                "MD, FCAP", true, LocalDate.of(2026, 1, 10)
        );
        doctorMvc.perform(post("/api/doctors")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(docReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.specialization").value("Clinical Pathology"));
        doctorMvc.perform(get("/api/doctors/99")).andExpect(status().isNotFound());
        doctorMvc.perform(delete("/api/doctors/1")).andExpect(status().isNoContent());

        MockMvc testMvc = mvc(new LabTestController(labTestService));
        LabTestResponse testResp = new LabTestResponse(
                2L, "CBC-01", "Complete Blood Count", TestCategory.HEMATOLOGY,
                "Standard 5-part diff CBC", new BigDecimal("45.00"),
                "WBC 4.0-11.0; Hb 12.0-17.5", "EDTA Whole Blood", "4 hours", true
        );
        when(labTestService.create(any())).thenReturn(testResp);
        LabTestRequest testReq = new LabTestRequest(
                "CBC-01", "Complete Blood Count", TestCategory.HEMATOLOGY,
                "Standard 5-part diff CBC", new BigDecimal("45.00"),
                "WBC 4.0-11.0; Hb 12.0-17.5", "EDTA Whole Blood", "4 hours", true
        );
        testMvc.perform(post("/api/lab-tests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.price").value(45.00));
        testMvc.perform(delete("/api/lab-tests/2")).andExpect(status().isNoContent());
    }

    @Test
    void appointmentSampleReportAndResultCrudEndpoints() throws Exception {
        MockMvc aptMvc = mvc(new AppointmentController(appointmentService));
        AppointmentResponse apt = new AppointmentResponse(
                10L, "APT-100", 1L, "Aarav Kulkarni", "MRN-1001",
                1L, "Dr. Patel", "Pathology",
                LocalDateTime.of(2026, 12, 12, 9, 30), AppointmentStatus.SCHEDULED, "Annual check"
        );
        when(appointmentService.create(any())).thenReturn(apt);
        AppointmentRequest aptReq = new AppointmentRequest(
                null, 1L, 1L, LocalDateTime.of(2026, 12, 12, 9, 30),
                AppointmentStatus.SCHEDULED, "Annual check"
        );
        aptMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(aptReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.appointmentCode").value("APT-100"));
        aptMvc.perform(delete("/api/appointments/10")).andExpect(status().isNoContent());

        MockMvc sampleMvc = mvc(new SampleController(sampleService));
        SampleResponse smp = new SampleResponse(
                11L, "SMP-100", 1L, "Aarav Kulkarni", "MRN-1001",
                2L, "CBC-01", "Complete Blood Count",
                LocalDateTime.of(2026, 12, 11, 10, 0), "Whole Blood",
                SampleStatus.COLLECTED, "Devon", "Routine", null
        );
        when(sampleService.create(any())).thenReturn(smp);
        SampleRequest smpReq = new SampleRequest(
                null, 1L, 2L, LocalDateTime.of(2026, 12, 11, 10, 0),
                "Whole Blood", SampleStatus.COLLECTED, "Devon", "Routine", null
        );
        sampleMvc.perform(post("/api/samples")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(smpReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sampleBarcode").value("SMP-100"));
        sampleMvc.perform(delete("/api/samples/11")).andExpect(status().isNoContent());

        MockMvc reportMvc = mvc(new LabReportController(labReportService));
        ReportResultResponse resultResp = new ReportResultResponse(
                100L, 20L, "REP-200", "Hemoglobin",
                new BigDecimal("14.20"), "g/dL", "12.0 - 16.0",
                new BigDecimal("12.0"), new BigDecimal("16.0"), ResultStatus.NORMAL
        );
        LabReportResponse reportResp = new LabReportResponse(
                20L, "REP-200", 1L, "Aarav Kulkarni", "MRN-1001",
                1L, "Dr. Patel", "Pathology", LocalDate.of(2026, 12, 11),
                ReportStatus.PENDING, "CBC", "M. Rivera", null, "Normal",
                List.of(resultResp)
        );
        when(labReportService.create(any())).thenReturn(reportResp);
        when(labReportService.findById(20L)).thenReturn(reportResp);

        LabReportRequest reportReq = new LabReportRequest(
                null, 1L, 1L, LocalDate.of(2026, 12, 11),
                ReportStatus.PENDING, "CBC", "M. Rivera", "Normal",
                List.of(new ReportResultItemRequest(
                        "Hemoglobin", new BigDecimal("14.20"), "g/dL", "12.0 - 16.0",
                        new BigDecimal("12.0"), new BigDecimal("16.0"), ResultStatus.NORMAL
                ))
        );
        reportMvc.perform(post("/api/reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reportReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.results[0].testParameter").value("Hemoglobin"));

        MockMvc resultMvc = mvc(new ReportResultController(reportResultService));
        when(reportResultService.create(any())).thenReturn(resultResp);
        ReportResultRequest resReq = new ReportResultRequest(
                20L, "Hemoglobin", new BigDecimal("14.20"), "g/dL",
                "12.0 - 16.0", new BigDecimal("12.0"), new BigDecimal("16.0"), ResultStatus.NORMAL
        );
        resultMvc.perform(post("/api/report-results")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(resReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.measuredValue").value(14.20));
        resultMvc.perform(delete("/api/report-results/100")).andExpect(status().isNoContent());
    }
}
