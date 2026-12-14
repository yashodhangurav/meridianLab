package com.meridianlab.backend.repository;

import com.meridianlab.backend.entity.SampleEntity;
import com.meridianlab.backend.entity.SampleStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SampleRepository extends JpaRepository<SampleEntity, Long> {

    @EntityGraph(attributePaths = {"patient", "test"})
    List<SampleEntity> findAllByOrderByCollectionDateDesc();

    @EntityGraph(attributePaths = {"patient", "test"})
    List<SampleEntity> findByPatientIdOrderByCollectionDateDesc(Long patientId);

    @EntityGraph(attributePaths = {"patient", "test"})
    List<SampleEntity> findByTestIdOrderByCollectionDateDesc(Long testId);

    @EntityGraph(attributePaths = {"patient", "test"})
    List<SampleEntity> findByStatusOrderByCollectionDateDesc(SampleStatus status);

    @EntityGraph(attributePaths = {"patient", "test"})
    Optional<SampleEntity> findWithDetailsById(Long id);

    boolean existsBySampleBarcode(String sampleBarcode);
    boolean existsByPatientId(Long patientId);
    boolean existsByTestId(Long testId);
    long countByStatusNot(SampleStatus status);
}
