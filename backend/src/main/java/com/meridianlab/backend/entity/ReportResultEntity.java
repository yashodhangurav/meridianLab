package com.meridianlab.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "report_results")
public class ReportResultEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "report_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_report_results_report")
    )
    private LabReportEntity report;

    @Column(name = "test_parameter", nullable = false, length = 120)
    private String testParameter;

    @Column(name = "measured_value", nullable = false, precision = 14, scale = 4)
    private BigDecimal measuredValue;

    @Column(nullable = false, length = 32)
    private String unit;

    @Column(name = "reference_range", nullable = false, length = 80)
    private String referenceRange;

    @Column(name = "ref_min", precision = 14, scale = 4)
    private BigDecimal refMin;

    @Column(name = "ref_max", precision = 14, scale = 4)
    private BigDecimal refMax;

    @Enumerated(EnumType.STRING)
    @Column(name = "result_status", nullable = false, length = 24)
    private ResultStatus resultStatus = ResultStatus.NORMAL;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LabReportEntity getReport() { return report; }
    public void setReport(LabReportEntity report) { this.report = report; }

    public String getTestParameter() { return testParameter; }
    public void setTestParameter(String testParameter) { this.testParameter = testParameter; }

    public BigDecimal getMeasuredValue() { return measuredValue; }
    public void setMeasuredValue(BigDecimal measuredValue) { this.measuredValue = measuredValue; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public String getReferenceRange() { return referenceRange; }
    public void setReferenceRange(String referenceRange) { this.referenceRange = referenceRange; }

    public BigDecimal getRefMin() { return refMin; }
    public void setRefMin(BigDecimal refMin) { this.refMin = refMin; }

    public BigDecimal getRefMax() { return refMax; }
    public void setRefMax(BigDecimal refMax) { this.refMax = refMax; }

    public ResultStatus getResultStatus() { return resultStatus; }
    public void setResultStatus(ResultStatus resultStatus) { this.resultStatus = resultStatus; }
}
