package com.meridianlab.backend.repository;

import com.meridianlab.backend.entity.LabTestEntity;
import com.meridianlab.backend.entity.TestCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LabTestRepository extends JpaRepository<LabTestEntity, Long> {
    Optional<LabTestEntity> findByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCaseAndIdNot(String code, Long id);
    List<LabTestEntity> findByCategory(TestCategory category);
    List<LabTestEntity> findByNameContainingIgnoreCaseOrCodeContainingIgnoreCase(String name, String code);
}
