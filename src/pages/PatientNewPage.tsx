import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Doctor, Patient, PatientRequest } from '../types/lab';
import { labApi } from '../api/labApi';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SplitButton } from '../components/SplitButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface PatientNewPageProps {
  doctors: Doctor[];
  onRefresh: () => Promise<void>;
}

export const PatientNewPage: React.FC<PatientNewPageProps> = ({ doctors, onRefresh }) => {
  useDocumentTitle('Register Patient — Meridian Lab');
  const navigate = useNavigate();

  const todayIso = new Date().toISOString().slice(0, 10);

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodGroup, setBloodGroup] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [registrationDate, setRegistrationDate] = useState(todayIso);
  const [referringDoctor, setReferringDoctor] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = parseInt(age, 10);
    if (!name.trim() || Number.isNaN(parsedAge) || parsedAge < 0 || parsedAge > 150) {
      setError('Enter a valid patient name and age (0–150).');
      return;
    }

    const payload: PatientRequest = {
      name: name.trim(),
      age: parsedAge,
      gender,
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      registrationDate: registrationDate || todayIso,
      bloodGroup: bloodGroup || undefined,
      referringDoctor: referringDoctor.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    try {
      setSubmitting(true);
      setError(null);
      const created: Patient = await labApi.createPatient(payload);
      await onRefresh();
      navigate(`/patients/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register patient');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="site-section bg-white/55 relative overflow-clip min-h-screen text-navy-800">
      <div className="container pt-25 lg:pt-30 pb-100 lg:pb-140">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Patients', to: '/patients' },
            { label: 'Register Patient' },
          ]}
        />

        <div className="mb-30">
          <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">POST /api/patients</p>
          <h1 className="h1 text-navy-800 mb-0">Register Patient</h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 md:p-30 max-w-[78rem] flex flex-col gap-y-20"
        >
          {error && (
            <div
              role="alert"
              className="p-14 rounded-[0.7rem] bg-status-error-bg border border-status-error-border text-status-error text-sm flex items-center gap-x-8"
            >
              <AlertCircle className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-20">
            <div>
              <label htmlFor="patient-name" className="text-xs uppercase text-navy-800/60 block mb-4">
                Full Name*
              </label>
              <input
                id="patient-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Patient full name"
                className="lab-underline-input"
              />
            </div>

            <div className="grid grid-cols-3 gap-12">
              <div>
                <label htmlFor="patient-age" className="text-xs uppercase text-navy-800/60 block mb-4">
                  Age*
                </label>
                <input
                  id="patient-age"
                  type="number"
                  min={0}
                  max={150}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="lab-underline-input"
                />
              </div>
              <div>
                <label htmlFor="patient-gender" className="text-xs uppercase text-navy-800/60 block mb-4">
                  Gender*
                </label>
                <select
                  id="patient-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="lab-underline-input cursor-pointer"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="patient-blood" className="text-xs uppercase text-navy-800/60 block mb-4">
                  Blood
                </label>
                <select
                  id="patient-blood"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="lab-underline-input cursor-pointer"
                >
                  <option value="">Optional</option>
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-20">
            <div>
              <label htmlFor="patient-phone" className="text-xs uppercase text-navy-800/60 block mb-4">
                Phone Number*
              </label>
              <input
                id="patient-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1-555-0100"
                className="lab-underline-input"
              />
            </div>
            <div>
              <label htmlFor="patient-email" className="text-xs uppercase text-navy-800/60 block mb-4">
                Email Address*
              </label>
              <input
                id="patient-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@example.com"
                className="lab-underline-input"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-20">
            <div className="sm:col-span-2">
              <label htmlFor="patient-address" className="text-xs uppercase text-navy-800/60 block mb-4">
                Address*
              </label>
              <input
                id="patient-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, city, state"
                className="lab-underline-input"
              />
            </div>
            <div>
              <label htmlFor="patient-reg-date" className="text-xs uppercase text-navy-800/60 block mb-4">
                Registration Date*
              </label>
              <input
                id="patient-reg-date"
                type="date"
                required
                value={registrationDate}
                onChange={(e) => setRegistrationDate(e.target.value)}
                className="lab-underline-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="patient-doctor" className="text-xs uppercase text-navy-800/60 block mb-4">
              Referring Doctor
            </label>
            {doctors.length > 0 ? (
              <select
                id="patient-doctor"
                value={referringDoctor}
                onChange={(e) => setReferringDoctor(e.target.value)}
                className="lab-underline-input cursor-pointer"
              >
                <option value="">Optional — select doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} ({d.specialization})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="patient-doctor"
                type="text"
                value={referringDoctor}
                onChange={(e) => setReferringDoctor(e.target.value)}
                placeholder="Optional (add doctors under Settings)"
                className="lab-underline-input"
              />
            )}
          </div>

          <div>
            <label htmlFor="patient-notes" className="text-xs uppercase text-navy-800/60 block mb-4">
              Clinical Notes
            </label>
            <input
              id="patient-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes"
              className="lab-underline-input"
            />
          </div>

          <div className="pt-15 flex flex-wrap items-center justify-between gap-12 border-t border-navy-800/10">
            <SplitButton label="Cancel" variant="secondary" to="/patients" icon="none" />
            <SplitButton
              type="submit"
              label={submitting ? 'Saving...' : 'Save to Database'}
              variant="primary"
              size="large"
              disabled={submitting}
            />
          </div>
        </form>
      </div>
    </section>
  );
};
