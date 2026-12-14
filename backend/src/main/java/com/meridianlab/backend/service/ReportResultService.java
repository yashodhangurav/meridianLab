package com.meridianlab.backend.service;

import com.meridianlab.backend.dto.ReportResultItemRequest;
import com.meridianlab.backend.dto.ReportResultRequest;
import com.meridianlab.backend.dto.ReportResultResponse;
import com.meridianlab.backend.entity.LabReportEntity;
import com.meridianlab.backend.entity.ReportResultEntity;
import com.meridianlab.backend.entity.ResultStatus;
import com.meridianlab.backend.exception.ResourceNotFoundException;
import com.meridianlab.backend.repository.LabReportRepository;
import com.meridianlab.backend.repository.ReportResultRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ReportResultService {

    private static final Pattern NUMERIC_RANGE_PATTERN =
            Pattern.compile("^\\s*(-?\\d+(?:\\.\\d+)?)\\s*[-–]\\s*(-?\\d+(?:\\.\\d+)?)\\s*$");

    private final ReportResultRepository resultRepository;
    private final LabReportRepository reportRepository;

    public ReportResultService(
            ReportResultRepository resultRepository,
            LabReportRepository reportRepository
    ) {
        this.resultRepository = resultRepository;
        this.reportRepository = reportRepository;
    }

    @Transactional(readOnly = true)
    public List<ReportResultResponse> findAll(Long reportId) {
        List<ReportResultEntity> rows = (reportId != null)
                ? resultRepository.findByReportIdOrderByIdAsc(reportId)
                : resultRepository.findAllByOrderByIdAsc();
        return rows.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ReportResultResponse findById(Long id) {
        ReportResultEntity entity = resultRepository.findWithReportById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report result not found with id: " + id));
        return toResponse(entity);
    }

    @Transactional
    public ReportResultResponse create(ReportResultRequest request) {
        LabReportEntity report = reportRepository.findById(request.reportId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Lab report not found with id: " + request.reportId()
                ));

        ReportResultEntity entity = new ReportResultEntity();
        entity.setReport(report);
        applyFields(
                entity,
                request.testParameter(),
                request.measuredValue(),
                request.unit(),
                request.referenceRange(),
                request.refMin(),
                request.refMax(),
                request.resultStatus()
        );
        return toResponse(resultRepository.save(entity));
    }

    @Transactional
    public ReportResultEntity createForReport(LabReportEntity report, ReportResultItemRequest item) {
        ReportResultEntity entity = new ReportResultEntity();
        entity.setReport(report);
        applyFields(
                entity,
                item.testParameter(),
                item.measuredValue(),
                item.unit(),
                item.referenceRange(),
                item.refMin(),
                item.refMax(),
                item.resultStatus()
        );
        return resultRepository.save(entity);
    }

    @Transactional
    public ReportResultResponse update(Long id, ReportResultRequest request) {
        ReportResultEntity entity = resultRepository.findWithReportById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report result not found with id: " + id));

        LabReportEntity report = reportRepository.findById(request.reportId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Lab report not found with id: " + request.reportId()
                ));

        entity.setReport(report);
        applyFields(
                entity,
                request.testParameter(),
                request.measuredValue(),
                request.unit(),
                request.referenceRange(),
                request.refMin(),
                request.refMax(),
                request.resultStatus()
        );
        return toResponse(resultRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!resultRepository.existsById(id)) {
            throw new ResourceNotFoundException("Report result not found with id: " + id);
        }
        resultRepository.deleteById(id);
    }

    public ReportResultResponse toResponse(ReportResultEntity entity) {
        LabReportEntity report = entity.getReport();
        return new ReportResultResponse(
                entity.getId(),
                report.getId(),
                report.getReportCode(),
                entity.getTestParameter(),
                entity.getMeasuredValue(),
                entity.getUnit(),
                entity.getReferenceRange(),
                entity.getRefMin(),
                entity.getRefMax(),
                entity.getResultStatus()
        );
    }

    private void applyFields(
            ReportResultEntity entity,
            String testParameter,
            BigDecimal measuredValue,
            String unit,
            String referenceRange,
            BigDecimal refMin,
            BigDecimal refMax,
            ResultStatus explicitStatus
    ) {
        if (refMin != null && refMax != null && refMin.compareTo(refMax) > 0) {
            throw new IllegalArgumentException("refMin cannot be greater than refMax");
        }

        entity.setTestParameter(testParameter.trim());
        entity.setMeasuredValue(measuredValue);
        entity.setUnit(unit.trim());
        entity.setReferenceRange(referenceRange.trim());
        entity.setRefMin(refMin);
        entity.setRefMax(refMax);
        entity.setResultStatus(
                explicitStatus != null
                        ? explicitStatus
                        : computeStatus(measuredValue, refMin, refMax, referenceRange)
        );
    }

    private ResultStatus computeStatus(
            BigDecimal measuredValue,
            BigDecimal refMin,
            BigDecimal refMax,
            String referenceRange
    ) {
        BigDecimal min = refMin;
        BigDecimal max = refMax;

        if (min == null || max == null) {
            Matcher matcher = NUMERIC_RANGE_PATTERN.matcher(referenceRange.trim());
            if (matcher.matches()) {
                min = new BigDecimal(matcher.group(1));
                max = new BigDecimal(matcher.group(2));
            }
        }

        if (min == null || max == null) {
            return ResultStatus.NORMAL;
        }

        if (min.signum() > 0 && measuredValue.compareTo(min.multiply(new BigDecimal("0.7"))) < 0) {
            return ResultStatus.CRITICAL;
        }
        if (max.signum() > 0 && measuredValue.compareTo(max.multiply(new BigDecimal("1.5"))) > 0) {
            return ResultStatus.CRITICAL;
        }
        if (measuredValue.compareTo(min) < 0) {
            return ResultStatus.LOW;
        }
        if (measuredValue.compareTo(max) > 0) {
            return ResultStatus.HIGH;
        }
        return ResultStatus.NORMAL;
    }
}
