package com.meridianlab.backend.controller;

import com.meridianlab.backend.dto.SampleRequest;
import com.meridianlab.backend.dto.SampleResponse;
import com.meridianlab.backend.entity.SampleStatus;
import com.meridianlab.backend.service.SampleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/samples")
public class SampleController {

    private final SampleService sampleService;

    public SampleController(SampleService sampleService) {
        this.sampleService = sampleService;
    }

    @GetMapping
    public List<SampleResponse> getAll(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long testId,
            @RequestParam(required = false) SampleStatus status
    ) {
        return sampleService.findAll(patientId, testId, status);
    }

    @GetMapping("/{id}")
    public SampleResponse getById(@PathVariable Long id) {
        return sampleService.findById(id);
    }

    @PostMapping
    public ResponseEntity<SampleResponse> create(@Valid @RequestBody SampleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sampleService.create(request));
    }

    @PutMapping("/{id}")
    public SampleResponse update(
            @PathVariable Long id,
            @Valid @RequestBody SampleRequest request
    ) {
        return sampleService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        sampleService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
