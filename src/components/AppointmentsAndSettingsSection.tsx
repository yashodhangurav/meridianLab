import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import {
  Appointment,
  AppointmentStatus,
  Doctor,
  LabTest,
  Patient,
  Sample,
  SampleStatus,
} from '../types/lab';
import { formatDateTime, formatEnumLabel, labApi } from '../api/labApi';
import { Breadcrumbs } from './Breadcrumbs';
import { SplitButton } from './SplitButton';

interface AppointmentsAndSettingsSectionProps {
  patients: Patient[];
  doctors: Doctor[];
  tests: LabTest[];
  appointments: Appointment[];
  samples: Sample[];
  onRefresh: () => Promise<void>;
}

const SAMPLE_NEXT: Record<SampleStatus, SampleStatus> = {
  SCHEDULED: 'COLLECTED',
  COLLECTED: 'IN_PROCESSING',
  IN_PROCESSING: 'ANALYZED',
  ANALYZED: 'VERIFIED',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
};

export const AppointmentsAndSettingsSection: React.FC<AppointmentsAndSettingsSectionProps> = ({
  patients,
  doctors,
  tests,
  appointments,
  samples,
  onRefresh,
}) => {
  // Appointment form state
  const [aptPatientId, setAptPatientId] = useState('');
  const [aptDoctorId, setAptDoctorId] = useState('');
  const [aptDate, setAptDate] = useState('');
  const [aptReason, setAptReason] = useState('');

  // Sample form state
  const [smpPatientId, setSmpPatientId] = useState('');
  const [smpTestId, setSmpTestId] = useState('');
  const [smpType, setSmpType] = useState('');
  const [smpCollectedBy, setSmpCollectedBy] = useState('');
  const [smpPriority, setSmpPriority] = useState('Routine');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptPatientId || !aptDoctorId || !aptDate) {
      setError('Select patient, doctor, and appointment date/time.');
      return;
    }
    try {
      setBusy(true);
      setError(null);
      setStatusMsg(null);
      await labApi.createAppointment({
        patientId: Number(aptPatientId),
        doctorId: Number(aptDoctorId),
        appointmentDate: aptDate.length === 16 ? `${aptDate}:00` : aptDate,
        status: 'SCHEDULED',
        reason: aptReason.trim() || undefined,
      });
      await onRefresh();
      setAptReason('');
      setStatusMsg('Appointment saved to database.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create appointment');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateAppointmentStatus = async (apt: Appointment, status: AppointmentStatus) => {
    try {
      setBusy(true);
      setError(null);
      await labApi.updateAppointment(apt.id, {
        appointmentCode: apt.appointmentCode,
        patientId: apt.patientId,
        doctorId: apt.doctorId,
        appointmentDate: apt.appointmentDate,
        status,
        reason: apt.reason || undefined,
      });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update appointment');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAppointment = async (id: number) => {
    if (!window.confirm('Delete this appointment?')) return;
    try {
      setBusy(true);
      setError(null);
      await labApi.deleteAppointment(id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete appointment');
    } finally {
      setBusy(false);
    }
  };

  const handleLogSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!smpPatientId || !smpTestId || !smpType.trim()) {
      setError('Select patient, lab test, and enter sample type.');
      return;
    }
    try {
      setBusy(true);
      setError(null);
      setStatusMsg(null);
      await labApi.createSample({
        patientId: Number(smpPatientId),
        testId: Number(smpTestId),
        sampleType: smpType.trim(),
        status: 'COLLECTED',
        collectedBy: smpCollectedBy.trim() || undefined,
        priority: smpPriority,
      });
      await onRefresh();
      setSmpType('');
      setSmpCollectedBy('');
      setStatusMsg('Sample logged to database.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create sample');
    } finally {
      setBusy(false);
    }
  };

  const handleAdvanceSample = async (smp: Sample) => {
    const nextStatus = SAMPLE_NEXT[smp.status];
    try {
      setBusy(true);
      setError(null);
      await labApi.updateSample(smp.id, {
        sampleBarcode: smp.sampleBarcode,
        patientId: smp.patientId,
        testId: smp.testId,
        collectionDate: smp.collectionDate,
        sampleType: smp.sampleType,
        status: nextStatus,
        collectedBy: smp.collectedBy || undefined,
        priority: smp.priority || undefined,
        notes: smp.notes || undefined,
      });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update sample');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSample = async (id: number) => {
    if (!window.confirm('Delete this sample record?')) return;
    try {
      setBusy(true);
      setError(null);
      await labApi.deleteSample(id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete sample');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="site-section bg-white/55 overflow-clip relative text-navy-800 min-h-screen">
      <div className="container pt-25 lg:pt-30 pb-100 lg:pb-140">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Schedule & Samples' },
          ]}
        />

        <div className="mb-30 flex flex-col md:flex-row md:items-end justify-between gap-16">
          <div>
            <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
              {appointments.length} Appointments · {samples.length} Samples
            </p>
            <h1 className="h1 text-navy-800 mb-0">Schedule &amp; Samples</h1>
          </div>
          <SplitButton label="Manage Doctors & Settings" variant="secondary" to="/settings" />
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

        {statusMsg && (
          <div
            role="status"
            className="mb-20 p-14 rounded-[0.7rem] bg-status-success-bg border border-status-success-border text-status-success text-sm flex items-center gap-x-8"
          >
            <CheckCircle2 className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Two Clean Side-by-Side Forms */}
        <div className="grid lg:grid-cols-2 gap-20 mb-25">
          {/* Book Appointment */}
          <form
            onSubmit={handleBookAppointment}
            className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 flex flex-col gap-y-14"
          >
            <p className="text--dot uppercase text-xs mb-0">Book Appointment (POST /api/appointments)</p>
            {(patients.length === 0 || doctors.length === 0) && (
              <p className="text-xs text-status-warning mb-0">
                Add at least one{' '}
                <Link to="/patients/new" className="underline">
                  patient
                </Link>{' '}
                and one{' '}
                <Link to="/settings" className="underline">
                  doctor
                </Link>{' '}
                first.
              </p>
            )}
            <div className="grid sm:grid-cols-2 gap-12">
              <select
                required
                value={aptPatientId}
                onChange={(e) => setAptPatientId(e.target.value)}
                className="lab-underline-input cursor-pointer"
              >
                <option value="">Select patient*</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.mrn})
                  </option>
                ))}
              </select>
              <select
                required
                value={aptDoctorId}
                onChange={(e) => setAptDoctorId(e.target.value)}
                className="lab-underline-input cursor-pointer"
              >
                <option value="">Select doctor*</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid sm:grid-cols-2 gap-12">
              <input
                type="datetime-local"
                required
                value={aptDate}
                onChange={(e) => setAptDate(e.target.value)}
                className="lab-underline-input"
              />
              <input
                type="text"
                value={aptReason}
                onChange={(e) => setAptReason(e.target.value)}
                placeholder="Reason (optional)"
                className="lab-underline-input"
              />
            </div>
            <div className="flex justify-end pt-6">
              <SplitButton
                type="submit"
                label="Book Appointment"
                variant="primary"
                disabled={busy || patients.length === 0 || doctors.length === 0}
              />
            </div>
          </form>

          {/* Log Sample */}
          <form
            onSubmit={handleLogSample}
            className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 flex flex-col gap-y-14"
          >
            <p className="text--dot uppercase text-xs mb-0">Log Sample (POST /api/samples)</p>
            {(patients.length === 0 || tests.length === 0) && (
              <p className="text-xs text-status-warning mb-0">
                Add at least one{' '}
                <Link to="/patients/new" className="underline">
                  patient
                </Link>{' '}
                and one{' '}
                <Link to="/tests" className="underline">
                  lab test
                </Link>{' '}
                first.
              </p>
            )}
            <div className="grid sm:grid-cols-2 gap-12">
              <select
                required
                value={smpPatientId}
                onChange={(e) => setSmpPatientId(e.target.value)}
                className="lab-underline-input cursor-pointer"
              >
                <option value="">Select patient*</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.mrn})
                  </option>
                ))}
              </select>
              <select
                required
                value={smpTestId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSmpTestId(val);
                  const found = tests.find((t) => String(t.id) === val);
                  if (found?.sampleType && !smpType) {
                    setSmpType(found.sampleType);
                  }
                }}
                className="lab-underline-input cursor-pointer"
              >
                <option value="">Select lab test*</option>
                {tests.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code} — {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid sm:grid-cols-3 gap-12">
              <input
                type="text"
                required
                value={smpType}
                onChange={(e) => setSmpType(e.target.value)}
                placeholder="Sample type*"
                className="lab-underline-input"
              />
              <input
                type="text"
                value={smpCollectedBy}
                onChange={(e) => setSmpCollectedBy(e.target.value)}
                placeholder="Collected by"
                className="lab-underline-input"
              />
              <select
                value={smpPriority}
                onChange={(e) => setSmpPriority(e.target.value)}
                className="lab-underline-input cursor-pointer"
              >
                <option value="Routine">Routine</option>
                <option value="STAT">STAT</option>
              </select>
            </div>
            <div className="flex justify-end pt-6">
              <SplitButton
                type="submit"
                label="Log Sample"
                variant="primary"
                disabled={busy || patients.length === 0 || tests.length === 0}
              />
            </div>
          </form>
        </div>

        {/* Live Appointments List */}
        <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 mb-25">
          <p className="text--dot uppercase text-xs mb-14">
            Appointments ({appointments.length})
          </p>
          {appointments.length === 0 ? (
            <p className="text-sm text-navy-800/60 mb-0">No appointments in database yet.</p>
          ) : (
            <div className="divide-y divide-navy-800/10">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="py-12 flex flex-col md:flex-row md:items-center justify-between gap-10"
                >
                  <div>
                    <div className="font-medium text-sm">
                      {apt.appointmentCode} · {apt.patientName} → {apt.doctorName}
                    </div>
                    <div className="text-xs text-navy-800/60 mt-2">
                      {formatDateTime(apt.appointmentDate)}
                      {apt.reason ? ` · ${apt.reason}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-x-8">
                    <select
                      value={apt.status}
                      onChange={(e) =>
                        handleUpdateAppointmentStatus(apt, e.target.value as AppointmentStatus)
                      }
                      disabled={busy}
                      className="px-8 py-5 rounded-xs border border-navy-800/20 text-xs bg-white cursor-pointer"
                    >
                      <option value="SCHEDULED">Scheduled</option>
                      <option value="CHECKED_IN">Checked In</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="NO_SHOW">No Show</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteAppointment(apt.id)}
                      disabled={busy}
                      aria-label={`Delete appointment ${apt.appointmentCode}`}
                      className="p-6 rounded-xs bg-status-error-bg text-status-error hover:bg-status-error hover:text-white"
                    >
                      <Trash2 className="w-[1.3rem] h-[1.3rem]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Samples List */}
        <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
          <p className="text--dot uppercase text-xs mb-14">Samples ({samples.length})</p>
          {samples.length === 0 ? (
            <p className="text-sm text-navy-800/60 mb-0">No samples in database yet.</p>
          ) : (
            <div className="divide-y divide-navy-800/10">
              {samples.map((smp) => (
                <div
                  key={smp.id}
                  className="py-12 flex flex-col md:flex-row md:items-center justify-between gap-10"
                >
                  <div>
                    <div className="font-medium text-sm">
                      {smp.sampleBarcode} · {smp.patientName} · {smp.testName}
                    </div>
                    <div className="text-xs text-navy-800/60 mt-2">
                      {smp.sampleType} · {formatDateTime(smp.collectionDate)}
                      {smp.priority ? ` · ${smp.priority}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-x-8">
                    <span className="px-8 py-4 rounded-xs text-xs uppercase border border-navy-800/15 font-medium">
                      {formatEnumLabel(smp.status)}
                    </span>
                    {smp.status !== 'VERIFIED' && smp.status !== 'REJECTED' && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceSample(smp)}
                        disabled={busy}
                        className="px-10 py-5 rounded-xs text-xs font-medium bg-navy-800 text-white hover:bg-medical-600 transition-colors"
                      >
                        Advance →
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteSample(smp.id)}
                      disabled={busy}
                      aria-label={`Delete sample ${smp.sampleBarcode}`}
                      className="p-6 rounded-xs bg-status-error-bg text-status-error hover:bg-status-error hover:text-white"
                    >
                      <Trash2 className="w-[1.3rem] h-[1.3rem]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
