import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Edit3, Trash2 } from 'lucide-react';
import { Appointment, LabReport, Patient, PatientStatus, Sample } from '../types/lab';
import { formatDateTime, formatEnumLabel, labApi } from '../api/labApi';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SplitButton } from '../components/SplitButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface PatientDetailPageProps {
  patients: Patient[];
  reports: LabReport[];
  appointments: Appointment[];
  samples: Sample[];
  onRefresh: () => Promise<void>;
}

export const PatientDetailPage: React.FC<PatientDetailPageProps> = ({
  patients,
  reports,
  appointments,
  samples,
  onRefresh,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const patient = patients.find(
    (p) => String(p.id) === id || p.mrn.toLowerCase() === (id || '').toLowerCase(),
  );

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [referringDoctor, setReferringDoctor] = useState('');
  const [status, setStatus] = useState<PatientStatus>('ACTIVE');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (patient) {
      setName(patient.name);
      setAge(String(patient.age));
      setGender(patient.gender);
      setPhone(patient.phone);
      setEmail(patient.email);
      setAddress(patient.address);
      setBloodGroup(patient.bloodGroup || '');
      setReferringDoctor(patient.referringDoctor || '');
      setStatus(patient.status);
      setNotes(patient.notes || '');
    }
  }, [patient]);

  useDocumentTitle(
    patient ? `${patient.name} — Meridian Lab` : 'Patient Not Found — Meridian Lab',
  );

  if (!patient) {
    return (
      <section className="site-section bg-white/55 relative overflow-clip min-h-screen text-navy-800">
        <div className="container pt-25 lg:pt-30 pb-100">
          <Breadcrumbs
            items={[
              { label: 'Overview', to: '/' },
              { label: 'Patients', to: '/patients' },
              { label: 'Not Found' },
            ]}
          />
          <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-30 max-w-[60rem]">
            <h1 className="h2 mb-12">Patient record &ldquo;{id}&rdquo; not found.</h1>
            <SplitButton label="Back to Patients" variant="primary" icon="arrow-left" to="/patients" />
          </div>
        </div>
      </section>
    );
  }

  const patientReports = reports.filter((r) => r.patientId === patient.id);
  const patientAppointments = appointments.filter((a) => a.patientId === patient.id);
  const patientSamples = samples.filter((s) => s.patientId === patient.id);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      setError(null);
      setSavedMsg(null);
      await labApi.updatePatient(patient.id, {
        mrn: patient.mrn,
        name: name.trim(),
        age: parseInt(age, 10) || 0,
        gender,
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        registrationDate: patient.registrationDate,
        bloodGroup: bloodGroup || undefined,
        referringDoctor: referringDoctor.trim() || undefined,
        status,
        notes: notes.trim() || undefined,
      });
      await onRefresh();
      setEditing(false);
      setSavedMsg('Patient updated in database.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update patient');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete patient ${patient.name} (${patient.mrn})?`)) return;
    try {
      setBusy(true);
      setError(null);
      await labApi.deletePatient(patient.id);
      await onRefresh();
      navigate('/patients');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete patient');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="site-section bg-white/55 relative overflow-clip min-h-screen text-navy-800">
      <div className="container pt-25 lg:pt-30 pb-100 lg:pb-140">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Patients', to: '/patients' },
            { label: `${patient.name} (${patient.mrn})` },
          ]}
        />

        <div className="mb-25 flex flex-col md:flex-row md:items-end justify-between gap-16">
          <div>
            <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
              {patient.mrn} · Registered {patient.registrationDate}
            </p>
            <h1 className="h1 text-navy-800 mb-0">{patient.name}</h1>
          </div>
          <div className="flex flex-wrap gap-8">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-x-6 px-14 py-8 rounded-xs border border-navy-800/20 bg-white hover:bg-clinical-surface text-xs font-medium"
            >
              <Edit3 className="w-[1.4rem] h-[1.4rem]" />
              <span>{editing ? 'Cancel Edit' : 'Edit'}</span>
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="inline-flex items-center gap-x-6 px-14 py-8 rounded-xs border border-status-error-border bg-status-error-bg text-status-error hover:bg-status-error hover:text-white text-xs font-medium transition-colors"
            >
              <Trash2 className="w-[1.4rem] h-[1.4rem]" />
              <span>Delete</span>
            </button>
            <SplitButton label="Back" variant="secondary" icon="arrow-left" to="/patients" />
          </div>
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

        {savedMsg && (
          <div
            role="status"
            className="mb-20 p-14 rounded-[0.7rem] bg-status-success-bg border border-status-success-border text-status-success text-sm flex items-center gap-x-8"
          >
            <CheckCircle2 className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-20">
          <div className="lg:col-span-5">
            {editing ? (
              <form
                onSubmit={handleSave}
                className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 flex flex-col gap-y-14"
              >
                <p className="text--dot uppercase text-xs mb-4">Edit Patient Record</p>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Name*"
                  className="lab-underline-input"
                />
                <div className="grid grid-cols-3 gap-10">
                  <input
                    type="number"
                    min={0}
                    max={150}
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Age"
                    className="lab-underline-input"
                  />
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="lab-underline-input"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PatientStatus)}
                    className="lab-underline-input"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="PENDING_REPORT">Pending Report</option>
                    <option value="VERIFIED">Verified</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone*"
                  className="lab-underline-input"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email*"
                  className="lab-underline-input"
                />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Address*"
                  className="lab-underline-input"
                />
                <input
                  type="text"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  placeholder="Blood group"
                  className="lab-underline-input"
                />
                <input
                  type="text"
                  value={referringDoctor}
                  onChange={(e) => setReferringDoctor(e.target.value)}
                  placeholder="Referring doctor"
                  className="lab-underline-input"
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Clinical notes"
                  className="lab-underline-input"
                />
                <SplitButton
                  type="submit"
                  label={busy ? 'Updating...' : 'Save Changes'}
                  variant="primary"
                  disabled={busy}
                />
              </form>
            ) : (
              <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 space-y-16 text-sm">
                <p className="text--dot uppercase text-xs mb-0">Demographics</p>
                <dl className="grid grid-cols-2 gap-12">
                  <div>
                    <dt className="text-xs uppercase text-navy-800/50">Age / Gender</dt>
                    <dd className="font-medium">{patient.age}Y · {patient.gender}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-navy-800/50">Status</dt>
                    <dd className="font-medium">{formatEnumLabel(patient.status)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-navy-800/50">Phone</dt>
                    <dd>{patient.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-navy-800/50">Email</dt>
                    <dd className="break-all">{patient.email}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs uppercase text-navy-800/50">Address</dt>
                    <dd>{patient.address}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-navy-800/50">Blood Group</dt>
                    <dd>{patient.bloodGroup || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase text-navy-800/50">Referring Doctor</dt>
                    <dd>{patient.referringDoctor || '—'}</dd>
                  </div>
                  {patient.notes && (
                    <div className="col-span-2 pt-10 border-t border-navy-800/10">
                      <dt className="text-xs uppercase text-navy-800/50 mb-4">Clinical Notes</dt>
                      <dd className="text-navy-800/80">{patient.notes}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col gap-y-20">
            <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
              <div className="flex items-center justify-between pb-12 mb-12 border-b border-navy-800/10">
                <span className="text--dot uppercase text-xs">
                  Lab Reports ({patientReports.length})
                </span>
                <Link to="/reports" className="text-xs text-medical-600 hover:underline">
                  Create / Manage →
                </Link>
              </div>
              {patientReports.length === 0 ? (
                <p className="text-sm text-navy-800/60 mb-0">No reports linked to this patient.</p>
              ) : (
                <div className="divide-y divide-navy-800/10">
                  {patientReports.map((rep) => (
                    <Link
                      key={rep.id}
                      to={`/reports/${rep.id}`}
                      className="py-10 flex items-center justify-between gap-x-10 text-sm hover:text-medical-600"
                    >
                      <div>
                        <div className="font-medium">
                          {rep.reportCode} · {rep.panelName || 'Diagnostic Report'}
                        </div>
                        <div className="text-xs text-navy-800/55">
                          {rep.reportDate} · {rep.doctorName} · {rep.results.length} result(s)
                        </div>
                      </div>
                      <span className="text-xs uppercase font-medium">
                        {formatEnumLabel(rep.verificationStatus)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-20">
              <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
                <p className="text--dot uppercase text-xs pb-10 mb-10 border-b border-navy-800/10">
                  Appointments ({patientAppointments.length})
                </p>
                {patientAppointments.length === 0 ? (
                  <p className="text-sm text-navy-800/60 mb-0">None scheduled.</p>
                ) : (
                  <div className="space-y-8 text-xs">
                    {patientAppointments.map((a) => (
                      <div key={a.id} className="pb-8 border-b border-navy-800/10 last:border-0">
                        <div className="font-medium">{a.doctorName}</div>
                        <div className="text-navy-800/60">
                          {formatDateTime(a.appointmentDate)} · {formatEnumLabel(a.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
                <p className="text--dot uppercase text-xs pb-10 mb-10 border-b border-navy-800/10">
                  Samples ({patientSamples.length})
                </p>
                {patientSamples.length === 0 ? (
                  <p className="text-sm text-navy-800/60 mb-0">None collected.</p>
                ) : (
                  <div className="space-y-8 text-xs">
                    {patientSamples.map((s) => (
                      <div key={s.id} className="pb-8 border-b border-navy-800/10 last:border-0">
                        <div className="font-medium">{s.sampleBarcode} · {s.testName}</div>
                        <div className="text-navy-800/60">
                          {s.sampleType} · {formatEnumLabel(s.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
