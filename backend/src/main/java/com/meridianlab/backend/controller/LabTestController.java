package com.meridianlab.backend.controller;

import com.meridianlab.backend.dto.LabTestRequest;
import com.meridianlab.backend.dto.LabTestResponse;
import com.meridianlab.backend.entity.TestCategory;
import com.meridianlab.backend.service.LabTestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/lab-tests", "/api/tests"})
public class LabTestController {

    private final LabTestService labTestService;

    public LabTestController(LabTestService labTestService) {
        this.labTestService = labTestService;
    }

    @GetMapping
    public List<LabTestResponse> getAll(
            @RequestParam(required = false) TestCategory category,
            @RequestParam(required = false) String query
    ) {
        return labTestService.findAll(category, query);
    }

    @GetMapping("/{id}")
    public LabTestResponse getById(@PathVariable Long id) {
        return labTestService.findById(id);
    }

    @PostMapping
    public ResponseEntity<LabTestResponse> create(@Valid @RequestBody LabTestRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(labTestService.create(request));
    }

    @PutMapping("/{id}")
    public LabTestResponse update(
            @PathVariable Long id,
            @Valid @RequestBody LabTestRequest request
    ) {
        return labTestService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        labTestService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
