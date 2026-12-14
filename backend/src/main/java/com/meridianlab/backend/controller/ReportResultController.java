package com.meridianlab.backend.controller;

import com.meridianlab.backend.dto.ReportResultRequest;
import com.meridianlab.backend.dto.ReportResultResponse;
import com.meridianlab.backend.service.ReportResultService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/report-results")
public class ReportResultController {

    private final ReportResultService reportResultService;

    public ReportResultController(ReportResultService reportResultService) {
        this.reportResultService = reportResultService;
    }

    @GetMapping
    public List<ReportResultResponse> getAll(@RequestParam(required = false) Long reportId) {
        return reportResultService.findAll(reportId);
    }

    @GetMapping("/{id}")
    public ReportResultResponse getById(@PathVariable Long id) {
        return reportResultService.findById(id);
    }

    @PostMapping
    public ResponseEntity<ReportResultResponse> create(@Valid @RequestBody ReportResultRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reportResultService.create(request));
    }

    @PutMapping("/{id}")
    public ReportResultResponse update(
            @PathVariable Long id,
            @Valid @RequestBody ReportResultRequest request
    ) {
        return reportResultService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        reportResultService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
