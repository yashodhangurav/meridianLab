package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.SampleRequest;
import com.meridianlab.backend.dto.SampleResponse;
import com.meridianlab.backend.entity.LabTestEntity;
import com.meridianlab.backend.entity.PatientEntity;
import com.meridianlab.backend.entity.SampleEntity;
import com.meridianlab.backend.entity.SampleStatus;
import com.meridianlab.backend.exception.DuplicateResourceException;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.repository.SampleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class SampleService {

    private final SampleRepository sampleRepository;
    private final PatientService patientService;
    private final LabTestService labTestService;

    public SampleService(
            SampleRepository sampleRepository,
            PatientService patientService,
            LabTestService labTestService
    ) {
        this.sampleRepository = sampleRepository;
        this.patientService = patientService;
        this.labTestService = labTestService;
    }

    @Transactional(readOnly = true)
    public List<SampleResponse> findAll(Long patientId, Long testId, SampleStatus status) {
        List<SampleEntity> samples;
        if (patientId != null) {
            samples = sampleRepository.findByPatientIdOrderByCollectionDateDesc(patientId);
        } else if (testId != null) {
            samples = sampleRepository.findByTestIdOrderByCollectionDateDesc(testId);
        } else if (status != null) {
            samples = sampleRepository.findByStatusOrderByCollectionDateDesc(status);
        } else {
            samples = sampleRepository.findAllByOrderByCollectionDateDesc();
        }
        return samples.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public SampleResponse findById(Long id) {
        SampleEntity entity = sampleRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sample not found with id: " + id));
        return toResponse(entity);
    }

    @Transactional
    public SampleResponse create(SampleRequest request) {
        String barcode = resolveBarcode(request.sampleBarcode());
        if (sampleRepository.existsBySampleBarcode(barcode)) {
            throw new DuplicateResourceException("Sample already exists with barcode: " + barcode);
        }

        PatientEntity patient = patientService.getEntityById(request.patientId());
        LabTestEntity test = labTestService.getEntityById(request.testId());

        SampleEntity entity = new SampleEntity();
        entity.setSampleBarcode(barcode);
        entity.setPatient(patient);
        entity.setTest(test);
        entity.setCollectionDate(
                request.collectionDate() != null ? request.collectionDate() : LocalDateTime.now()
        );
        entity.setSampleType(request.sampleType().trim());
        entity.setStatus(request.status() != null ? request.status() : SampleStatus.COLLECTED);
        entity.setCollectedBy(request.collectedBy() != null ? request.collectedBy().trim() : null);
        entity.setPriority(
                request.priority() != null && !request.priority().isBlank() ? request.priority().trim() : "Routine"
        );
        entity.setNotes(request.notes() != null ? request.notes().trim() : null);

        return toResponse(sampleRepository.save(entity));
    }

    @Transactional
    public SampleResponse update(Long id, SampleRequest request) {
        SampleEntity entity = sampleRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sample not found with id: " + id));

        if (request.sampleBarcode() != null && !request.sampleBarcode().isBlank()) {
            String barcode = request.sampleBarcode().trim().toUpperCase();
            if (!barcode.equalsIgnoreCase(entity.getSampleBarcode())
                    && sampleRepository.existsBySampleBarcode(barcode)) {
                throw new DuplicateResourceException("Another sample already uses barcode: " + barcode);
            }
            entity.setSampleBarcode(barcode);
        }

        PatientEntity patient = patientService.getEntityById(request.patientId());
        LabTestEntity test = labTestService.getEntityById(request.testId());

        entity.setPatient(patient);
        entity.setTest(test);
        if (request.collectionDate() != null) {
            entity.setCollectionDate(request.collectionDate());
        }
        entity.setSampleType(request.sampleType().trim());
        if (request.status() != null) {
            entity.setStatus(request.status());
        }
        if (request.collectedBy() != null) {
            entity.setCollectedBy(request.collectedBy().trim());
        }
        if (request.priority() != null && !request.priority().isBlank()) {
            entity.setPriority(request.priority().trim());
        }
        if (request.notes() != null) {
            entity.setNotes(request.notes().trim());
        }

        return toResponse(sampleRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!sampleRepository.existsById(id)) {
            throw new ResourceNotFoundException("Sample not found with id: " + id);
        }
        sampleRepository.deleteById(id);
    }

    private String resolveBarcode(String requestedBarcode) {
        if (requestedBarcode != null && !requestedBarcode.isBlank()) {
            return requestedBarcode.trim().toUpperCase();
        }
        return "SMP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private SampleResponse toResponse(SampleEntity entity) {
        PatientEntity patient = entity.getPatient();
        LabTestEntity test = entity.getTest();
        return new SampleResponse(
                entity.getId(),
                entity.getSampleBarcode(),
                patient.getId(),
                patient.getName(),
                patient.getMrn(),
                test.getId(),
                test.getCode(),
                test.getName(),
                entity.getCollectionDate(),
                entity.getSampleType(),
                entity.getStatus(),
                entity.getCollectedBy(),
                entity.getPriority(),
                entity.getNotes()
        );
    }
}
