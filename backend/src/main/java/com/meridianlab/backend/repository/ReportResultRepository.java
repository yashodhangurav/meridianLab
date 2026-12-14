package com.meridianlab.backend.repository;

import com.meridianlab.backend.entity.ReportResultEntity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReportResultRepository extends JpaRepository<ReportResultEntity, Long> {

    @EntityGraph(attributePaths = {"report"})
    List<ReportResultEntity> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"report"})
    List<ReportResultEntity> findByReportIdOrderByIdAsc(Long reportId);

    @EntityGraph(attributePaths = {"report"})
    Optional<ReportResultEntity> findWithReportById(Long id);

    boolean existsByReportId(Long reportId);
    long countByReportId(Long reportId);
}
