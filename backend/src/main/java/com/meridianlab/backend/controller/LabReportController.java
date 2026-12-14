package com.meridianlab.backend.controller;

import com.meridianlab.backend.dto.LabReportRequest;
import com.meridianlab.backend.dto.LabReportResponse;
import com.meridianlab.backend.dto.ReportResultResponse;
import com.meridianlab.backend.entity.ReportStatus;
import com.meridianlab.backend.service.LabReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/reports", "/api/lab-reports"})
public class LabReportController {

    private final LabReportService reportService;

    public LabReportController(LabReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    public List<LabReportResponse> getAll(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) ReportStatus status
    ) {
        return reportService.findAll(patientId, doctorId, status);
    }

    @GetMapping("/{id}")
    public LabReportResponse getById(@PathVariable Long id) {
        return reportService.findById(id);
    }

    @GetMapping("/{id}/results")
    public List<ReportResultResponse> getReportResults(@PathVariable Long id) {
        return reportService.findById(id).results();
    }

    @PostMapping
    public ResponseEntity<LabReportResponse> create(@Valid @RequestBody LabReportRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reportService.create(request));
    }

    @PutMapping("/{id}")
    public LabReportResponse update(
            @PathVariable Long id,
            @Valid @RequestBody LabReportRequest request
    ) {
        return reportService.update(id, request);
    }

    @PatchMapping("/{id}/verify")
    public LabReportResponse verify(@PathVariable Long id) {
        return reportService.verifyReport(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        reportService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
