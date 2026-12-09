import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  DiagnosticTest,
  LabReport,
  LabSettings,
  Patient,
  StaffMember,
  TestAvailability,
} from '../types/lab';
import { BrandMark } from './BrandMark';
import { SplitButton } from './SplitButton';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
  sheetClassName?: string;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  onClose,
  children,
  wide = false,
  sheetClassName = '',
}) => {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-15 md:p-25 bg-navy-950/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          wide ? 'max-w-[92rem]' : 'max-w-[64rem]'
        } bg-white text-navy-800 rounded-[1rem] border border-navy-800/15 overflow-hidden my-auto ${sheetClassName}`}
      >
        <div className="flex items-start justify-between gap-x-15 p-20 border-b border-navy-800/15 no-print">
          <div>
            {subtitle && (
              <p className="text--dot uppercase text-xs text-navy-800/60 mb-6">{subtitle}</p>
            )}
            <h3 className="h2 text-navy-800 mb-0">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="size-32 rounded-xs bg-navy-800/10 hover:bg-navy-800 hover:text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            <X className="w-[1.6rem] h-[1.6rem]" />
          </button>
        </div>
        <div className="p-20 max-h-[82vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

/* 1. LAB REPORT INSPECTOR MODAL */
interface ReportInspectorModalProps {
  report: LabReport;
  settings: LabSettings;
  onVerify: (reportId: string) => void;
  onClose: () => void;
}

export const ReportInspectorModal: React.FC<ReportInspectorModalProps> = ({
  report,
  settings,
  onVerify,
  onClose,
}) => {
  const handleDownload = () => {
    const lines = [
      `${settings.labName} (${settings.cliaId})`,
      `Address: ${settings.address}`,
      `================================================================`,
      `DIAGNOSTIC LAB REPORT: ${report.reportCode}`,
      `Panel: ${report.panelName} (${report.category})`,
      `Patient: ${report.patientName} | ${report.patientMrn} | ${report.patientAgeGender}`,
      `Ordering Physician: ${report.doctorName}`,
      `Lab Technician: ${report.technicianName}`,
      `Collected: ${report.collectedAt} | Reported: ${report.reportedAt}`,
      `Verification Status: ${report.status.toUpperCase()}${
        report.verifiedAt ? ` (Verified ${report.verifiedAt})` : ''
      }`,
      `================================================================`,
      `PARAMETER                     RESULT      UNIT         REF RANGE         FLAG`,
      ...report.parameters.map(
        (p) =>
          `${p.name.padEnd(30)}${p.value.padEnd(12)}${p.unit.padEnd(13)}${p.refRangeLabel.padEnd(
            18,
          )}${p.flag.toUpperCase()}`,
      ),
      `================================================================`,
      `Clinical Note: ${report.clinicalNote}`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.reportCode}_${report.patientName.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusMeta =
    report.status === 'verified'
      ? {
          label: 'Verified & Released',
          cls: 'bg-status-success-bg text-status-success border-status-success-border',
        }
      : report.status === 'critical'
        ? {
            label: 'Critical Abnormal Flag',
            cls: 'bg-status-error-bg text-status-error border-status-error-border',
          }
        : {
            label: 'Pending Verification',
            cls: 'bg-status-warning-bg text-status-warning border-status-warning-border',
          };

  return (
    <ModalShell
      title={report.panelName}
      subtitle={`${report.reportCode} · ${report.category}`}
      onClose={onClose}
      wide
      sheetClassName="print-report-sheet"
    >
      {/* Print-only Letterhead */}
      <div className="hidden print:flex items-center justify-between pb-15 mb-15 border-b border-navy-800/30">
        <div>
          <BrandMark size="md" />
          <p className="text-xs mt-4">
            {settings.labName} · {settings.cliaId}
          </p>
        </div>
        <div className="text-right text-xs">
          <div>{settings.address}</div>
          <div>{settings.email}</div>
        </div>
      </div>

      {/* Patient & Verification Metadata Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 p-15 rounded-[0.7rem] bg-clinical-surface border border-navy-800/10 mb-20 text-sm">
        <div>
          <div className="text-xs uppercase text-navy-800/50 mb-4">Patient</div>
          <div className="font-medium text-navy-800">{report.patientName}</div>
          <div className="text-xs text-navy-800/70">
            {report.patientMrn} · {report.patientAgeGender}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase text-navy-800/50 mb-4">Clinicians</div>
          <div className="font-medium text-navy-800">{report.doctorName}</div>
          <div className="text-xs text-navy-800/70">Tech: {report.technicianName}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-navy-800/50 mb-4">Timestamps</div>
          <div className="text-navy-800">Collected: {report.collectedAt}</div>
          <div className="text-xs text-navy-800/70">Reported: {report.reportedAt}</div>
        </div>
        <div className="flex flex-col items-start lg:items-end justify-between">
          <span className={`px-10 py-4 rounded-xs text-xs uppercase border font-medium ${statusMeta.cls}`}>
            {statusMeta.label}
          </span>
          {report.verifiedAt && (
            <span className="text-xs text-navy-800/60 mt-4">Signed {report.verifiedAt}</span>
          )}
        </div>
      </div>

      {/* Parameter Results & Reference Range Table */}
      <div className="overflow-x-auto border border-navy-800/15 rounded-[0.7rem] mb-20">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-clinical-surface border-b border-navy-800/15 text-xs uppercase text-navy-800/60">
              <th className="py-10 px-14 font-medium">Analyte / Parameter</th>
              <th className="py-10 px-14 font-medium">Result</th>
              <th className="py-10 px-14 font-medium">Normal Range</th>
              <th className="py-10 px-14 font-medium hidden md:table-cell">Range Position</th>
              <th className="py-10 px-14 font-medium">Indicator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-800/10">
            {report.parameters.map((param) => {
              const span = Math.max(param.refMax - param.refMin, 0.01);
              const rawPct = ((param.numericValue - param.refMin) / span) * 60 + 20;
              const clampedPct = Math.max(4, Math.min(96, rawPct));
              const flagPill =
                param.flag === 'normal'
                  ? 'bg-status-success-bg text-status-success border-status-success-border'
                  : param.flag === 'critical'
                    ? 'bg-status-error-bg text-status-error border-status-error-border'
                    : 'bg-status-warning-bg text-status-warning border-status-warning-border';

              return (
                <tr key={param.id} className="hover:bg-clinical-surface/50">
                  <td className="py-12 px-14 font-medium text-navy-800">{param.name}</td>
                  <td className="py-12 px-14 font-medium text-navy-800">
                    {param.value}{' '}
                    <span className="text-xs text-navy-800/60 font-normal">{param.unit}</span>
                  </td>
                  <td className="py-12 px-14 text-navy-800/70">
                    {param.refRangeLabel} {param.unit}
                  </td>
                  <td className="py-12 px-14 hidden md:table-cell w-[18rem]">
                    <div className="relative h-[0.6rem] rounded-full bg-navy-800/10 overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 bg-teal-500/35"
                        style={{ left: '20%', width: '60%' }}
                      />
                      <span
                        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-8 rounded-full ${
                          param.flag === 'normal'
                            ? 'bg-status-success'
                            : param.flag === 'critical'
                              ? 'bg-status-error'
                              : 'bg-status-warning'
                        }`}
                        style={{ left: `${clampedPct}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-12 px-14">
                    <span className={`px-8 py-3 rounded-xs text-xs uppercase border font-medium ${flagPill}`}>
                      {param.flag}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Clinical Note */}
      <div className="p-15 rounded-[0.7rem] border border-navy-800/15 mb-20 flex items-start gap-x-10 text-sm">
        {report.status === 'critical' ? (
          <AlertTriangle className="w-[1.8rem] h-[1.8rem] text-status-error flex-shrink-0 mt-2" />
        ) : (
          <ShieldCheck className="w-[1.8rem] h-[1.8rem] text-medical-500 flex-shrink-0 mt-2" />
        )}
        <div>
          <span className="font-medium text-navy-800">Pathologist Clinical Interpretation: </span>
          <span className="text-navy-800/75">{report.clinicalNote}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-12 pt-10 border-t border-navy-800/15 no-print">
        <div className="flex flex-wrap gap-10">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-x-6 px-14 py-8 rounded-xs border border-navy-800/20 hover:bg-clinical-surface text-sm font-medium transition-colors"
          >
            <Printer className="w-[1.5rem] h-[1.5rem]" />
            <span>Print Report</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-x-6 px-14 py-8 rounded-xs border border-navy-800/20 hover:bg-clinical-surface text-sm font-medium transition-colors"
          >
            <Download className="w-[1.5rem] h-[1.5rem]" />
            <span>Download TXT</span>
          </button>
        </div>

        {report.status !== 'verified' ? (
          <SplitButton
            label="Verify & Sign Off"
            variant="primary"
            size="large"
            onClick={() => onVerify(report.id)}
          />
        ) : (
          <span className="inline-flex items-center gap-x-6 text-sm text-status-success font-medium">
            <CheckCircle2 className="w-[1.6rem] h-[1.6rem]" />
            Verified by {report.doctorName}
          </span>
        )}
      </div>
    </ModalShell>
  );
};

/* 2. PATIENT REGISTRATION & DETAIL MODAL */
interface PatientModalProps {
  mode: 'register' | 'detail';
  patient?: Patient | null;
  reports: LabReport[];
  staff: StaffMember[];
  onRegister: (patient: Omit<Patient, 'id' | 'mrn' | 'lastVisit' | 'activeTests' | 'status'>) => void;
  onInspectReport: (report: LabReport) => void;
  onClose: () => void;
}

export const PatientModal: React.FC<PatientModalProps> = ({
  mode,
  patient,
  reports,
  staff,
  onRegister,
  onInspectReport,
  onClose,
}) => {
  const doctors = staff.filter((s) => s.role === 'Doctor');
  const [name, setName] = useState('');
  const [age, setAge] = useState('38');
  const [gender, setGender] = useState<Patient['gender']>('Female');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [referringDoctor, setReferringDoctor] = useState(
    doctors[0]?.name || 'Dr. Kavita Patel, MD',
  );
  const [notes, setNotes] = useState('');

  if (mode === 'detail' && patient) {
    const patientReports = reports.filter((r) => r.patientId === patient.id);
    return (
      <ModalShell title={patient.name} subtitle={`${patient.mrn} · Patient Record`} onClose={onClose}>
        <div className="grid sm:grid-cols-2 gap-12 p-15 rounded-[0.7rem] bg-clinical-surface border border-navy-800/10 mb-20 text-sm">
          <div>
            <div className="text-xs uppercase text-navy-800/50">Demographics</div>
            <div className="font-medium mt-4">
              {patient.age} Years · {patient.gender} · Blood Group {patient.bloodGroup}
            </div>
          </div>
          <div>
            <div className="text-xs uppercase text-navy-800/50">Referring Physician</div>
            <div className="font-medium mt-4">{patient.referringDoctor}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-navy-800/50">Contact</div>
            <div className="mt-4">
              {patient.phone} · {patient.email}
            </div>
          </div>
          <div>
            <div className="text-xs uppercase text-navy-800/50">Last Visit & Status</div>
            <div className="mt-4">
              {patient.lastVisit} · <span className="font-medium">{patient.status}</span>
            </div>
          </div>
        </div>

        <div className="mb-20">
          <div className="text-xs uppercase text-navy-800/60 mb-6">Clinical Notes</div>
          <p className="text-sm text-navy-800/80 p-12 rounded-[0.7rem] border border-navy-800/15">
            {patient.notes}
          </p>
        </div>

        <div>
          <div className="text-xs uppercase text-navy-800/60 mb-10">
            Linked Diagnostic Reports ({patientReports.length})
          </div>
          {patientReports.length === 0 ? (
            <p className="text-sm text-navy-800/60">No finalized reports generated for this patient yet.</p>
          ) : (
            <div className="flex flex-col gap-y-10">
              {patientReports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-12 rounded-[0.7rem] border border-navy-800/15 flex items-center justify-between gap-x-10"
                >
                  <div>
                    <div className="font-medium text-sm">{rep.panelName}</div>
                    <div className="text-xs text-navy-800/60">
                      {rep.reportCode} · {rep.reportedAt} · {rep.status.toUpperCase()}
                    </div>
                  </div>
                  <SplitButton
                    label="Open Report"
                    variant="secondary"
                    onClick={() => {
                      onClose();
                      onInspectReport(rep);
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </ModalShell>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onRegister({
      name: name.trim(),
      age: Math.max(1, parseInt(age, 10) || 35),
      gender,
      bloodGroup,
      phone: phone.trim() || '(510) 555-0100',
      email: email.trim() || 'patient@meridianlab.org',
      referringDoctor,
      notes: notes.trim() || 'New patient registration via clinical intake desk.',
    });
    onClose();
  };

  return (
    <ModalShell title="Register Patient" subtitle="New Clinical Intake" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-y-16">
        <div className="grid sm:grid-cols-2 gap-16">
          <div>
            <label className="text-xs uppercase text-navy-800/60 block mb-4">Full Name*</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Jordan Alvarez"
              className="lab-underline-input"
            />
          </div>
          <div className="grid grid-cols-3 gap-10">
            <div>
              <label className="text-xs uppercase text-navy-800/60 block mb-4">Age</label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="lab-underline-input"
              />
            </div>
            <div>
              <label className="text-xs uppercase text-navy-800/60 block mb-4">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Patient['gender'])}
                className="lab-underline-input"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase text-navy-800/60 block mb-4">Blood</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="lab-underline-input"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-16">
          <div>
            <label className="text-xs uppercase text-navy-800/60 block mb-4">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(510) 555-0199"
              className="lab-underline-input"
            />
          </div>
          <div>
            <label className="text-xs uppercase text-navy-800/60 block mb-4">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@domain.org"
              className="lab-underline-input"
            />
          </div>
        </div>

        <div>
          <label className="text-xs uppercase text-navy-800/60 block mb-4">
            Referring Physician
          </label>
          <select
            value={referringDoctor}
            onChange={(e) => setReferringDoctor(e.target.value)}
            className="lab-underline-input"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name} ({d.specialty})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs uppercase text-navy-800/60 block mb-4">Clinical Notes</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Fasting requirements, allergies, or diagnostic context"
            className="lab-underline-input"
          />
        </div>

        <div className="pt-10">
          <SplitButton
            type="submit"
            label="Complete Registration"
            variant="primary"
            size="large"
            className="w-full"
            disabled={!name.trim()}
          />
        </div>
      </form>
    </ModalShell>
  );
};

/* 3. TEST DETAIL & STATUS MANAGEMENT MODAL */
interface TestDetailModalProps {
  test: DiagnosticTest;
  onUpdateStatus: (testId: string, status: TestAvailability) => void;
  onClose: () => void;
}

export const TestDetailModal: React.FC<TestDetailModalProps> = ({
  test,
  onUpdateStatus,
  onClose,
}) => {
  const statuses: TestAvailability[] = ['Available', 'Stat Ready', 'Maintenance'];

  return (
    <ModalShell title={test.name} subtitle={`${test.code} · ${test.category}`} onClose={onClose}>
      <p className="text-base text-navy-800/80 mb-20">{test.description}</p>

      <div className="grid sm:grid-cols-2 gap-12 p-15 rounded-[0.7rem] bg-clinical-surface border border-navy-800/10 mb-20 text-sm">
        <div>
          <div className="text-xs uppercase text-navy-800/50">Specimen Required</div>
          <div className="font-medium mt-4">{test.sampleType}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-navy-800/50">Methodology</div>
          <div className="font-medium mt-4">{test.methodology}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-navy-800/50">Turnaround Time</div>
          <div className="font-medium mt-4">{test.turnaroundTime}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-navy-800/50">Analytes & Fee</div>
          <div className="font-medium mt-4">
            {test.parametersCount} Parameters · {test.price}
          </div>
        </div>
      </div>

      <div>
        <div className="text-xs uppercase text-navy-800/60 mb-8">Assay Operational Status</div>
        <div className="flex flex-wrap gap-8">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onUpdateStatus(test.id, st)}
              className={`px-14 py-8 rounded-xs text-xs uppercase font-medium border transition-colors ${
                test.status === st
                  ? 'bg-medical-700 text-white border-medical-700'
                  : 'bg-white text-navy-800 border-navy-800/20 hover:bg-clinical-surface'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>
    </ModalShell>
  );
};

/* 4. LABORATORY SETTINGS MODAL */
interface LabSettingsModalProps {
  settings: LabSettings;
  onSave: (next: LabSettings) => void;
  onClose: () => void;
}

export const LabSettingsModal: React.FC<LabSettingsModalProps> = ({
  settings,
  onSave,
  onClose,
}) => {
  const [form, setForm] = useState<LabSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <ModalShell title="Laboratory Settings" subtitle="System & Compliance" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-y-16">
        <div>
          <label className="text-xs uppercase text-navy-800/60 block mb-4">Laboratory Name</label>
          <input
            type="text"
            value={form.labName}
            onChange={(e) => setForm({ ...form, labName: e.target.value })}
            className="lab-underline-input"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-16">
          <div>
            <label className="text-xs uppercase text-navy-800/60 block mb-4">
              CLIA Accreditation ID
            </label>
            <input
              type="text"
              value={form.cliaId}
              onChange={(e) => setForm({ ...form, cliaId: e.target.value })}
              className="lab-underline-input"
            />
          </div>
          <div>
            <label className="text-xs uppercase text-navy-800/60 block mb-4">
              Reporting Units
            </label>
            <select
              value={form.unitSystem}
              onChange={(e) =>
                setForm({ ...form, unitSystem: e.target.value as LabSettings['unitSystem'] })
              }
              className="lab-underline-input"
            >
              <option value="Conventional">Conventional (mg/dL, U/L)</option>
              <option value="SI Units">SI Units (mmol/L, µkat/L)</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs uppercase text-navy-800/60 block mb-4">Medical Director</label>
          <input
            type="text"
            value={form.directorName}
            onChange={(e) => setForm({ ...form, directorName: e.target.value })}
            className="lab-underline-input"
          />
        </div>

        <div className="flex flex-col gap-y-10 pt-8">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={form.autoFlagAbnormal}
              onChange={(e) => setForm({ ...form, autoFlagAbnormal: e.target.checked })}
              className="lab-checkbox"
            />
            <span className="text-sm">Automatically highlight abnormal reference-range values</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={form.requireDualSignOff}
              onChange={(e) => setForm({ ...form, requireDualSignOff: e.target.checked })}
              className="lab-checkbox"
            />
            <span className="text-sm">Require attending pathologist sign-off for critical alerts</span>
          </label>
        </div>

        <div className="pt-10">
          <SplitButton
            type="submit"
            label="Save Laboratory Settings"
            variant="primary"
            size="large"
            className="w-full"
          />
        </div>
      </form>
    </ModalShell>
  );
};

/* 5. DOCTORS & LAB TECHNICIANS ROSTER MODAL */
interface StaffRosterModalProps {
  staff: StaffMember[];
  onClose: () => void;
}

export const StaffRosterModal: React.FC<StaffRosterModalProps> = ({ staff, onClose }) => {
  return (
    <ModalShell
      title="Doctors & Lab Technicians"
      subtitle="Active Clinical Shift Roster"
      onClose={onClose}
      wide
    >
      <div className="grid sm:grid-cols-2 gap-12">
        {staff.map((member) => (
          <div
            key={member.id}
            className="p-15 rounded-[0.7rem] border border-navy-800/15 bg-clinical-surface/60 flex flex-col justify-between gap-y-10"
          >
            <div>
              <div className="flex items-center justify-between gap-x-8 mb-6">
                <span className="text-xs uppercase font-medium text-medical-600">
                  {member.role}
                </span>
                <span
                  className={`px-8 py-3 rounded-xs text-xs border ${
                    member.status === 'On Duty'
                      ? 'bg-status-success-bg text-status-success border-status-success-border'
                      : 'bg-medical-50 text-medical-600 border-medical-200'
                  }`}
                >
                  {member.status}
                </span>
              </div>
              <div className="font-medium text-lg text-navy-800">{member.name}</div>
              <div className="text-sm text-navy-800/70 mt-2">{member.specialty}</div>
            </div>
            <div className="text-xs text-navy-800/55 pt-8 border-t border-navy-800/10">
              {member.credential}
            </div>
          </div>
        ))}
      </div>
    </ModalShell>
  );
};
