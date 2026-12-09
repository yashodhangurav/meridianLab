import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Settings } from 'lucide-react';
import { DiagnosticTest, LabSettings, StaffMember } from '../types/lab';
import { SplitButton } from './SplitButton';

interface AppointmentsAndSettingsSectionProps {
  settings: LabSettings;
  staff: StaffMember[];
  tests: DiagnosticTest[];
  onBookAppointment: (payload: {
    patientName: string;
    testCode: string;
    doctorNote: string;
    slot: string;
  }) => void;
  onOpenSettings: () => void;
  onOpenStaff: () => void;
}

export const AppointmentsAndSettingsSection: React.FC<AppointmentsAndSettingsSectionProps> = ({
  settings,
  staff,
  tests,
  onBookAppointment,
  onOpenSettings,
  onOpenStaff,
}) => {
  const [patientName, setPatientName] = useState('');
  const [testCode, setTestCode] = useState(tests[0]?.code || 'CBC-101');
  const [doctorNote, setDoctorNote] = useState('');
  const [slot, setSlot] = useState('Tomorrow · 08:30 AM');
  const [confirmedPrep, setConfirmedPrep] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !confirmedPrep) return;
    onBookAppointment({
      patientName: patientName.trim(),
      testCode,
      doctorNote: doctorNote.trim() || 'Routine Physician Order',
      slot,
    });
    setSubmittedMsg(`Appointment & sample barcode created for ${patientName.trim()} (${testCode}).`);
    setPatientName('');
    setDoctorNote('');
    setConfirmedPrep(false);
    setTimeout(() => setSubmittedMsg(null), 5000);
  };

  return (
    <section className="site-section bg-white/80 overflow-clip relative text-navy-800">
      <span className="absolute pointer-events-none w-full -top-50" id="contact-us" />
      <div className="container lg:grid lg:grid-cols-2 lg:gap-x-20">
        {/* LEFT COLUMN — Laboratory Information, Staff & Settings (matches Glyphic Contact Info) */}
        <div className="relative pt-20 pb-80 lg:pb-160 lg:pr-20">
          <span className="tl !w-auto !-left-20 -right-20 lg:!-left-0 lg:-right-10" />
          <span className="hidden lg:block rs right-0 top-0" />

          <div className="mb-80 lg:mb-120">
            <h2 className="h1 text-navy-800">Laboratory</h2>
          </div>

          <div className="relative pt-20">
            <span className="tl lg:w-auto lg:-right-20" />
            <div className="mb-50">
              <p className="text--dot mb-0 uppercase">Facility & Settings</p>
            </div>

            <div className="flex flex-col gap-y-25 text-[1.8rem] laptop:text-[2.1rem] tracking-tighter leading-none">
              <div className="min-h-[4.7rem] relative pb-20 pt-10 lg:pb-12 border-b border-navy-800/20">
                <div className="flex items-start">
                  <p className="mb-0 mr-20 lg:w-90 text-navy-800/50 flex-shrink-0">L:</p>
                  <div>
                    <div>{settings.labName}</div>
                    <div className="text-sm text-navy-800/60 mt-4 tracking-normal">
                      {settings.address} · {settings.cliaId}
                    </div>
                  </div>
                </div>
              </div>

              <div className="min-h-[4.7rem] relative pb-20 pt-10 lg:pb-12 border-b border-navy-800/20">
                <div className="flex items-center">
                  <p className="mb-0 mr-20 lg:w-90 text-navy-800/50 flex-shrink-0">E:</p>
                  <a className="link link--underline" href={`mailto:${settings.email}`}>
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="min-h-[4.7rem] relative pb-20 pt-10 lg:pb-12 border-b border-navy-800/20">
                <div className="flex items-center justify-between gap-x-10">
                  <div className="flex items-center">
                    <p className="mb-0 mr-20 lg:w-90 text-navy-800/50 flex-shrink-0">D:</p>
                    <span>
                      {staff.length} Doctors & Technicians Active
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenStaff}
                    className="text-sm text-medical-600 hover:underline tracking-normal flex-shrink-0"
                  >
                    View Roster →
                  </button>
                </div>
              </div>

              <div className="min-h-[4.7rem] relative pb-20 pt-10 lg:pb-12 border-b border-navy-800/20">
                <div className="flex items-center justify-between gap-x-10">
                  <div className="flex items-center">
                    <p className="mb-0 mr-20 lg:w-90 text-navy-800/50 flex-shrink-0">S:</p>
                    <span className="text-base tracking-normal">
                      {settings.unitSystem} Units · Auto-Flag{' '}
                      {settings.autoFlagAbnormal ? 'On' : 'Off'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="inline-flex items-center gap-x-6 px-10 py-6 rounded-xs bg-navy-800/10 hover:bg-medical-700 hover:text-white text-xs uppercase tracking-normal transition-colors"
                  >
                    <Settings className="w-[1.3rem] h-[1.3rem]" />
                    <span>Lab Settings</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Schedule Appointment & Sample Intake Form (matches Glyphic Get in Touch!) */}
        <div className="relative pt-20 pb-100 md:pb-160 lg:pl-20">
          <span className="tl !w-auto !-left-20 -right-20 lg:-right-0 lg:!-left-10" />

          <div className="mb-80 lg:mb-120">
            <h2 className="h1 text-navy-800">Schedule Test</h2>
          </div>

          <div className="relative pt-20">
            <span className="tl lg:!-left-20 lg:w-auto lg:right-0" />
            <div className="mb-50">
              <p className="text--dot mb-0 uppercase">Book Appointment & Sample Intake</p>
            </div>

            {submittedMsg && (
              <div className="mb-25 p-14 rounded-[0.7rem] bg-status-success-bg border border-status-success-border text-status-success text-sm flex items-center gap-x-10">
                <CheckCircle2 className="w-[1.8rem] h-[1.8rem] flex-shrink-0" />
                <span>{submittedMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-y-20 md:gap-y-25">
                <div className="form-control">
                  <input
                    placeholder="Patient Full Name*"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="lab-underline-input"
                  />
                </div>

                <div className="form-control relative">
                  <select
                    value={testCode}
                    onChange={(e) => setTestCode(e.target.value)}
                    aria-label="Diagnostic Test Panel"
                    className="lab-underline-input cursor-pointer pr-30 truncate"
                  >
                    {tests.map((t) => (
                      <option key={t.id} value={t.code}>
                        {t.code} — {t.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-[1.8rem] h-[1.8rem] text-navy-800/50 pointer-events-none absolute right-0 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>

                <div className="form-control">
                  <input
                    placeholder="Referring Physician / Clinical Note"
                    type="text"
                    value={doctorNote}
                    onChange={(e) => setDoctorNote(e.target.value)}
                    className="lab-underline-input"
                  />
                </div>

                <div className="form-control">
                  <input
                    placeholder="Preferred Phlebotomy Slot"
                    type="text"
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                    className="lab-underline-input"
                  />
                </div>
              </div>

              <div className="mt-30 mb-30">
                <label className="flex items-start cursor-pointer" htmlFor="prep_confirm_checkbox">
                  <input
                    id="prep_confirm_checkbox"
                    type="checkbox"
                    checked={confirmedPrep}
                    onChange={(e) => setConfirmedPrep(e.target.checked)}
                    className="lab-checkbox mt-[0.15rem]"
                  />
                  <span className="text-sm text-navy-800/80">
                    Confirm specimen collection requirements and patient fasting verification are
                    acknowledged.
                  </span>
                </label>
              </div>

              <div className="flex justify-center items-center mt-30">
                <SplitButton
                  type="submit"
                  label="Schedule Appointment"
                  variant="primary"
                  size="large"
                  disabled={!patientName.trim() || !confirmedPrep}
                  className="w-full"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
