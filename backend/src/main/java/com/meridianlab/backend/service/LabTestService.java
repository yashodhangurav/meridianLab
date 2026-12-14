package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.LabTestRequest;
import com.meridianlab.backend.dto.LabTestResponse;
import com.meridianlab.backend.entity.LabTestEntity;
import com.meridianlab.backend.entity.TestCategory;
import com.meridianlab.backend.exception.DuplicateResourceException;
import com.meridianlab.backend.exception.ResourceInUseException;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.repository.LabTestRepository;
import com.meridianlab.backend.repository.SampleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Service
public class LabTestService {

    private final LabTestRepository labTestRepository;
    private final SampleRepository sampleRepository;

    public LabTestService(LabTestRepository labTestRepository, SampleRepository sampleRepository) {
        this.labTestRepository = labTestRepository;
        this.sampleRepository = sampleRepository;
    }

    @Transactional(readOnly = true)
    public List<LabTestResponse> findAll(TestCategory category, String query) {
        List<LabTestEntity> tests;
        if (query != null && !query.isBlank()) {
            String trimmed = query.trim();
            tests = labTestRepository.findByNameContainingIgnoreCaseOrCodeContainingIgnoreCase(trimmed, trimmed);
            if (category != null) {
                tests = tests.stream().filter(t -> t.getCategory() == category).toList();
            }
        } else if (category != null) {
            tests = labTestRepository.findByCategory(category);
        } else {
            tests = labTestRepository.findAll();
        }
        return tests.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public LabTestResponse findById(Long id) {
        return toResponse(getEntityById(id));
    }

    @Transactional(readOnly = true)
    public LabTestEntity getEntityById(Long id) {
        return labTestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lab test not found with id: " + id));
    }

    @Transactional
    public LabTestResponse create(LabTestRequest request) {
        String code = resolveCode(request.code());
        if (labTestRepository.existsByCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Lab test already exists with code: " + code);
        }

        LabTestEntity entity = new LabTestEntity();
        entity.setCode(code);
        entity.setActive(request.active() != null ? request.active() : Boolean.TRUE);
        applyFields(entity, request);

        return toResponse(labTestRepository.save(entity));
    }

    @Transactional
    public LabTestResponse update(Long id, LabTestRequest request) {
        LabTestEntity entity = getEntityById(id);

        if (request.code() != null && !request.code().isBlank()) {
            String code = request.code().trim().toUpperCase();
            if (labTestRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
                throw new DuplicateResourceException("Another lab test already uses code: " + code);
            }
            entity.setCode(code);
        }
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        applyFields(entity, request);

        return toResponse(labTestRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!labTestRepository.existsById(id)) {
            throw new ResourceNotFoundException("Lab test not found with id: " + id);
        }
        if (sampleRepository.existsByTestId(id)) {
            throw new ResourceInUseException(
                    "Cannot delete lab test " + id + " because it is referenced by existing samples"
            );
        }
        labTestRepository.deleteById(id);
    }

    private String resolveCode(String requestedCode) {
        if (requestedCode != null && !requestedCode.isBlank()) {
            return requestedCode.trim().toUpperCase();
        }
        return "TST-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private void applyFields(LabTestEntity entity, LabTestRequest request) {
        entity.setName(request.name().trim());
        entity.setCategory(request.category());
        entity.setDescription(request.description() != null ? request.description().trim() : null);
        entity.setPrice(request.price().setScale(2, RoundingMode.HALF_UP));
        entity.setNormalReferenceInfo(request.normalReferenceInfo().trim());
        entity.setSampleType(request.sampleType() != null ? request.sampleType().trim() : null);
        entity.setTurnaroundTime(request.turnaroundTime() != null ? request.turnaroundTime().trim() : null);
    }

    private LabTestResponse toResponse(LabTestEntity entity) {
        return new LabTestResponse(
                entity.getId(),
                entity.getCode(),
                entity.getName(),
                entity.getCategory(),
                entity.getDescription(),
                entity.getPrice(),
                entity.getNormalReferenceInfo(),
                entity.getSampleType(),
                entity.getTurnaroundTime(),
                entity.getActive()
        );
    }
}
