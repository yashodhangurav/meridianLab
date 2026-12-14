import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Plus } from 'lucide-react';
import { Doctor, LabReport, Patient, ReportStatus } from '../types/lab';
import { formatEnumLabel, labApi } from '../api/labApi';
import { Breadcrumbs } from './Breadcrumbs';
import { SplitButton } from './SplitButton';

interface LabReportsCarouselSectionProps {
  reports: LabReport[];
  patients: Patient[];
  doctors: Doctor[];
  onRefresh: () => Promise<void>;
}

const REPORT_FILTERS: ('ALL' | ReportStatus)[] = [
  'ALL',
  'PENDING',
  'UNDER_REVIEW',
  'VERIFIED',
  'CRITICAL',
  'REJECTED',
];

export const LabReportsCarouselSection: React.FC<LabReportsCarouselSectionProps> = ({
  reports,
  patients,
  doctors,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'ALL' | ReportStatus>('ALL');
  const [formOpen, setFormOpen] = useState(false);

  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [panelName, setPanelName] = useState('');
  const [technicianName, setTechnicianName] = useState('');
  const [clinicalNote, setClinicalNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return reports;
    return reports.filter((r) => r.verificationStatus === filter);
  }, [reports, filter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorId) {
      setError('Select both a Patient and a Doctor.');
      return;
    }
    try {
      setBusy(true);
      setError(null);
      const created = await labApi.createReport({
        patientId: Number(patientId),
        doctorId: Number(doctorId),
        reportDate,
        verificationStatus: 'PENDING',
        panelName: panelName.trim() || undefined,
        technicianName: technicianName.trim() || undefined,
        clinicalNote: clinicalNote.trim() || undefined,
      });
      await onRefresh();
      navigate(`/reports/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create lab report');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="site-section relative bg-clinical-surface/65 overflow-clip min-h-screen">
      <div className="container pt-25 lg:pt-30 pb-100 md:pb-140">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Lab Reports' },
          ]}
        />

        <div className="mb-30 flex flex-col md:flex-row md:items-end justify-between gap-16">
          <div>
            <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
              {reports.length} Database Records
            </p>
            <h1 className="h1 text-navy-800 mb-0">Lab Reports</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setFormOpen((v) => !v);
              setError(null);
            }}
            className="inline-flex items-center gap-x-8 px-16 py-10 rounded-xs bg-medical-700 text-white hover:bg-medical-500 text-sm font-medium transition-colors"
          >
            <Plus className="w-[1.5rem] h-[1.5rem]" />
            <span>{formOpen ? 'Close Form' : 'New Lab Report'}</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-20 p-14 rounded-[0.7rem] bg-status-error-bg border border-status-error-border text-status-error text-sm flex items-center gap-x-8"
          >
            <AlertCircle className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleCreate}
            className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 md:p-25 mb-25 flex flex-col gap-y-16"
          >
            <p className="text--dot uppercase text-xs mb-0">Create Lab Report (POST /api/reports)</p>
            {(patients.length === 0 || doctors.length === 0) && (
              <p className="text-sm text-status-warning mb-0">
                Requires at least one patient and one doctor in the database.{' '}
                {patients.length === 0 && (
                  <Link to="/patients/new" className="underline mr-10">
                    Register Patient
                  </Link>
                )}
                {doctors.length === 0 && (
                  <Link to="/settings" className="underline">
                    Add Doctor
                  </Link>
                )}
              </p>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-16">
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Patient*</label>
                <select
                  required
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="lab-underline-input cursor-pointer"
                >
                  <option value="">Select patient...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.mrn})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Doctor*</label>
                <select
                  required
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="lab-underline-input cursor-pointer"
                >
                  <option value="">Select doctor...</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.specialization})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Report Date*</label>
                <input
                  type="date"
                  required
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="lab-underline-input"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-16">
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Panel Name</label>
                <input
                  type="text"
                  value={panelName}
                  onChange={(e) => setPanelName(e.target.value)}
                  placeholder="e.g., Lipid Panel"
                  className="lab-underline-input"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Technician</label>
                <input
                  type="text"
                  value={technicianName}
                  onChange={(e) => setTechnicianName(e.target.value)}
                  placeholder="Optional technician name"
                  className="lab-underline-input"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Clinical Note</label>
                <input
                  type="text"
                  value={clinicalNote}
                  onChange={(e) => setClinicalNote(e.target.value)}
                  placeholder="Optional note"
                  className="lab-underline-input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-10 pt-10 border-t border-navy-800/10">
              <SplitButton
                type="submit"
                label={busy ? 'Creating...' : 'Create Report & Add Results'}
                variant="primary"
                disabled={busy || patients.length === 0 || doctors.length === 0}
              />
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-6 mb-20">
          {REPORT_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-12 py-6 rounded-xs text-xs uppercase font-medium transition-colors ${
                filter === f
                  ? 'bg-medical-700 text-white'
                  : 'bg-navy-800/10 text-navy-800 hover:bg-navy-800/20'
              }`}
            >
              {f === 'ALL' ? `All (${reports.length})` : formatEnumLabel(f)}
            </button>
          ))}
        </div>

        {/* Reports Ledger Table */}
        <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-40 text-center">
              <p className="font-medium text-navy-800 mb-6">
                {reports.length === 0
                  ? 'No lab reports in database yet'
                  : 'No reports match this status filter'}
              </p>
              <p className="text-sm text-navy-800/60 mb-0">
                Create a report to add individual test parameter result rows.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-navy-800/12 text-xs uppercase text-navy-800/55 bg-clinical-surface/60">
                    <th className="py-12 px-16 font-medium">Report Code</th>
                    <th className="py-12 px-16 font-medium">Patient</th>
                    <th className="py-12 px-16 font-medium">Doctor</th>
                    <th className="py-12 px-16 font-medium hidden md:table-cell">Panel / Date</th>
                    <th className="py-12 px-16 font-medium hidden lg:table-cell">Results</th>
                    <th className="py-12 px-16 font-medium">Status</th>
                    <th className="py-12 px-16 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/10">
                  {filtered.map((rep) => {
                    const pillCls =
                      rep.verificationStatus === 'VERIFIED'
                        ? 'bg-status-success-bg text-status-success border-status-success-border'
                        : rep.verificationStatus === 'CRITICAL' || rep.verificationStatus === 'REJECTED'
                          ? 'bg-status-error-bg text-status-error border-status-error-border'
                          : 'bg-status-warning-bg text-status-warning border-status-warning-border';
                    return (
                      <tr key={rep.id} className="hover:bg-clinical-surface/50 transition-colors">
                        <td className="py-12 px-16 font-medium text-navy-800">
                          <Link
                            to={`/reports/${rep.id}`}
                            className="hover:text-medical-600 transition-colors"
                          >
                            {rep.reportCode}
                          </Link>
                        </td>
                        <td className="py-12 px-16">
                          {rep.patientName}{' '}
                          <span className="text-xs text-navy-800/55">({rep.patientMrn})</span>
                        </td>
                        <td className="py-12 px-16 text-navy-800/75">{rep.doctorName}</td>
                        <td className="py-12 px-16 text-xs text-navy-800/65 hidden md:table-cell">
                          <div>{rep.panelName || '—'}</div>
                          <div>{rep.reportDate}</div>
                        </td>
                        <td className="py-12 px-16 text-xs text-navy-800/70 hidden lg:table-cell">
                          {rep.results.length} parameter(s)
                        </td>
                        <td className="py-12 px-16">
                          <span className={`px-8 py-3 rounded-xs text-xs uppercase border font-medium ${pillCls}`}>
                            {formatEnumLabel(rep.verificationStatus)}
                          </span>
                        </td>
                        <td className="py-12 px-16 text-right">
                          <Link
                            to={`/reports/${rep.id}`}
                            className="text-xs font-medium text-medical-600 hover:underline"
                          >
                            Open →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
