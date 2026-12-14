package com.meridianlab.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "lab_settings")
public class LabSettingsEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lab_name", nullable = false, length = 160)
    private String labName;

    @Column(name = "clia_id", nullable = false, length = 64)
    private String cliaId;

    @Column(nullable = false, length = 240)
    private String address;

    @Column(nullable = false, length = 140)
    private String email;

    @Column(name = "director_name", nullable = false, length = 140)
    private String directorName;

    @Column(name = "unit_system", nullable = false, length = 32)
    private String unitSystem;

    @Column(name = "auto_flag_abnormal", nullable = false)
    private Boolean autoFlagAbnormal = true;

    @Column(name = "require_dual_sign_off", nullable = false)
    private Boolean requireDualSignOff = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLabName() { return labName; }
    public void setLabName(String labName) { this.labName = labName; }

    public String getCliaId() { return cliaId; }
    public void setCliaId(String cliaId) { this.cliaId = cliaId; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getDirectorName() { return directorName; }
    public void setDirectorName(String directorName) { this.directorName = directorName; }

    public String getUnitSystem() { return unitSystem; }
    public void setUnitSystem(String unitSystem) { this.unitSystem = unitSystem; }

    public Boolean getAutoFlagAbnormal() { return autoFlagAbnormal; }
    public void setAutoFlagAbnormal(Boolean autoFlagAbnormal) { this.autoFlagAbnormal = autoFlagAbnormal; }

    public Boolean getRequireDualSignOff() { return requireDualSignOff; }
    public void setRequireDualSignOff(Boolean requireDualSignOff) { this.requireDualSignOff = requireDualSignOff; }
}
