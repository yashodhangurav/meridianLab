import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Edit3, Plus, Trash2 } from 'lucide-react';
import { Doctor, LabSettings } from '../types/lab';
import { labApi } from '../api/labApi';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SplitButton } from '../components/SplitButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface SettingsPageProps {
  settings: LabSettings;
  doctors: Doctor[];
  onRefresh: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  doctors,
  onRefresh,
}) => {
  useDocumentTitle('Doctors & Settings — Meridian Lab');

  const [form, setForm] = useState<LabSettings>(settings);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Doctor CRUD form state
  const [editingDocId, setEditingDocId] = useState<number | null>(null);
  const [docName, setDocName] = useState('');
  const [docSpec, setDocSpec] = useState('');
  const [docPhone, setDocPhone] = useState('');
  const [docEmail, setDocEmail] = useState('');
  const [docLicense, setDocLicense] = useState('');
  const [docMsg, setDocMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      setError(null);
      setSettingsMsg(null);
      await labApi.updateSettings({
        labName: form.labName.trim(),
        cliaId: form.cliaId.trim(),
        address: form.address.trim(),
        email: form.email.trim(),
        directorName: form.directorName.trim(),
        unitSystem: form.unitSystem,
        autoFlagAbnormal: form.autoFlagAbnormal,
        requireDualSignOff: form.requireDualSignOff,
      });
      await onRefresh();
      setSettingsMsg('Laboratory settings saved to MySQL.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setBusy(false);
    }
  };

  const resetDoctorForm = () => {
    setEditingDocId(null);
    setDocName('');
    setDocSpec('');
    setDocPhone('');
    setDocEmail('');
    setDocLicense('');
  };

  const startEditDoctor = (d: Doctor) => {
    setEditingDocId(d.id);
    setDocName(d.name);
    setDocSpec(d.specialization);
    setDocPhone(d.phone);
    setDocEmail(d.email);
    setDocLicense(d.licenseNumber || '');
    setError(null);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      setError(null);
      setDocMsg(null);
      const payload = {
        name: docName.trim(),
        specialization: docSpec.trim(),
        phone: docPhone.trim(),
        email: docEmail.trim(),
        licenseNumber: docLicense.trim() || undefined,
        active: true,
      };
      if (editingDocId != null) {
        await labApi.updateDoctor(editingDocId, payload);
        setDocMsg('Doctor updated in database.');
      } else {
        await labApi.createDoctor(payload);
        setDocMsg('Doctor added to database.');
      }
      await onRefresh();
      resetDoctorForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save doctor');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDoctor = async (d: Doctor) => {
    if (!window.confirm(`Delete doctor ${d.name}?`)) return;
    try {
      setBusy(true);
      setError(null);
      setDocMsg(null);
      await labApi.deleteDoctor(d.id);
      await onRefresh();
      setDocMsg(`Deleted ${d.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete doctor');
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
            { label: 'Doctors & Settings' },
          ]}
        />

        <div className="mb-30">
          <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
            MySQL-Backed Configuration
          </p>
          <h1 className="h1 text-navy-800 mb-0">Doctors &amp; Settings</h1>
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

        <div className="grid lg:grid-cols-12 gap-20">
          {/* Doctors Management CRUD */}
          <div className="lg:col-span-6 flex flex-col gap-y-20">
            <form
              onSubmit={handleSaveDoctor}
              className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 flex flex-col gap-y-14"
            >
              <div className="flex items-center justify-between">
                <p className="text--dot uppercase text-xs mb-0 flex items-center gap-x-6">
                  <Plus className="w-[1.4rem] h-[1.4rem] text-medical-500" />
                  {editingDocId != null ? 'Edit Doctor' : 'Add Doctor (POST /api/doctors)'}
                </p>
                {editingDocId != null && (
                  <button
                    type="button"
                    onClick={resetDoctorForm}
                    className="text-xs text-navy-800/60 hover:underline"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              {docMsg && (
                <div className="p-10 rounded-xs bg-status-success-bg border border-status-success-border text-status-success text-xs flex items-center gap-x-6">
                  <CheckCircle2 className="w-[1.4rem] h-[1.4rem]" />
                  <span>{docMsg}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-12">
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="Doctor name*"
                  className="lab-underline-input"
                />
                <input
                  type="text"
                  required
                  value={docSpec}
                  onChange={(e) => setDocSpec(e.target.value)}
                  placeholder="Specialization*"
                  className="lab-underline-input"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-12">
                <input
                  type="tel"
                  required
                  value={docPhone}
                  onChange={(e) => setDocPhone(e.target.value)}
                  placeholder="Phone*"
                  className="lab-underline-input"
                />
                <input
                  type="email"
                  required
                  value={docEmail}
                  onChange={(e) => setDocEmail(e.target.value)}
                  placeholder="Email*"
                  className="lab-underline-input"
                />
                <input
                  type="text"
                  value={docLicense}
                  onChange={(e) => setDocLicense(e.target.value)}
                  placeholder="License (optional)"
                  className="lab-underline-input"
                />
              </div>
              <div className="flex justify-end">
                <SplitButton
                  type="submit"
                  label={editingDocId != null ? 'Update Doctor' : 'Add Doctor'}
                  variant="primary"
                  disabled={busy}
                />
              </div>
            </form>

            <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
              <p className="text--dot uppercase text-xs mb-14">Doctors ({doctors.length})</p>
              {doctors.length === 0 ? (
                <p className="text-sm text-navy-800/60 mb-0">
                  No doctors in database yet. Add a doctor above to book appointments and create
                  lab reports.
                </p>
              ) : (
                <div className="divide-y divide-navy-800/10">
                  {doctors.map((d) => (
                    <div key={d.id} className="py-12 flex items-center justify-between gap-x-10">
                      <div>
                        <div className="font-medium text-sm">{d.name}</div>
                        <div className="text-xs text-navy-800/60">
                          {d.specialization} · {d.email}
                        </div>
                      </div>
                      <div className="flex items-center gap-x-6 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditDoctor(d)}
                          aria-label={`Edit ${d.name}`}
                          className="p-6 rounded-xs bg-navy-800/10 hover:bg-medical-700 hover:text-white"
                        >
                          <Edit3 className="w-[1.3rem] h-[1.3rem]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDoctor(d)}
                          disabled={busy}
                          aria-label={`Delete ${d.name}`}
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

          {/* Laboratory Settings Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 md:p-25 flex flex-col gap-y-18"
            >
              <p className="text--dot uppercase text-xs mb-0">
                Facility Configuration (PUT /api/settings)
              </p>

              {settingsMsg && (
                <div
                  role="status"
                  className="p-12 rounded-[0.7rem] bg-status-success-bg border border-status-success-border text-status-success text-sm flex items-center gap-x-8"
                >
                  <CheckCircle2 className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
                  <span>{settingsMsg}</span>
                </div>
              )}

              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">
                  Laboratory Name*
                </label>
                <input
                  type="text"
                  required
                  value={form.labName}
                  onChange={(e) => setForm({ ...form, labName: e.target.value })}
                  className="lab-underline-input"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-16">
                <div>
                  <label className="text-xs uppercase text-navy-800/60 block mb-4">
                    CLIA / Accreditation ID*
                  </label>
                  <input
                    type="text"
                    required
                    value={form.cliaId}
                    onChange={(e) => setForm({ ...form, cliaId: e.target.value })}
                    placeholder="e.g. CLIA #05D..."
                    className="lab-underline-input"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase text-navy-800/60 block mb-4">
                    Reporting Unit System*
                  </label>
                  <select
                    value={form.unitSystem}
                    onChange={(e) => setForm({ ...form, unitSystem: e.target.value })}
                    className="lab-underline-input cursor-pointer"
                  >
                    <option value="Conventional">Conventional (mg/dL, U/L)</option>
                    <option value="SI Units">SI Units (mmol/L, µkat/L)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">
                  Facility Address*
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, city, postal code"
                  className="lab-underline-input"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-16">
                <div>
                  <label className="text-xs uppercase text-navy-800/60 block mb-4">
                    Clinical Email*
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="lab@domain.org"
                    className="lab-underline-input"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase text-navy-800/60 block mb-4">
                    Medical Director*
                  </label>
                  <input
                    type="text"
                    required
                    value={form.directorName}
                    onChange={(e) => setForm({ ...form, directorName: e.target.value })}
                    placeholder="Director name"
                    className="lab-underline-input"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-y-10 pt-6">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.autoFlagAbnormal}
                    onChange={(e) => setForm({ ...form, autoFlagAbnormal: e.target.checked })}
                    className="lab-checkbox"
                  />
                  <span className="text-sm">Auto-flag abnormal reference-range values</span>
                </label>
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.requireDualSignOff}
                    onChange={(e) => setForm({ ...form, requireDualSignOff: e.target.checked })}
                    className="lab-checkbox"
                  />
                  <span className="text-sm">Require pathologist sign-off for critical alerts</span>
                </label>
              </div>

              <div className="pt-12 border-t border-navy-800/10 flex justify-end">
                <SplitButton
                  type="submit"
                  label={busy ? 'Saving...' : 'Save Settings to DB'}
                  variant="primary"
                  size="large"
                  disabled={busy}
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
