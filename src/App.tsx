import { useEffect, useState } from 'react';
import {
  INITIAL_ACTIVITY,
  INITIAL_PATIENTS,
  INITIAL_REPORTS,
  INITIAL_SAMPLES,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  INITIAL_TESTS,
} from './data/mockLabData';
import {
  AppointmentSample,
  DiagnosticTest,
  LabActivityItem,
  LabReport,
  LabSettings,
  Patient,
  SampleStage,
  TestAvailability,
} from './types/lab';
import { AnimatedScientificBackground } from './components/AnimatedScientificBackground';
import { BrandMark } from './components/BrandMark';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { DashboardOperationsSection } from './components/DashboardOperationsSection';
import { StatementAndTelemetrySection } from './components/StatementAndTelemetrySection';
import { PatientsAndTestsSection } from './components/PatientsAndTestsSection';
import { LabReportsCarouselSection } from './components/LabReportsCarouselSection';
import { AtmosphericBannerSection } from './components/AtmosphericBannerSection';
import { AppointmentsAndSettingsSection } from './components/AppointmentsAndSettingsSection';
import { Footer } from './components/Footer';
import { ProtocolsFaqPage } from './components/ProtocolsFaqPage';
import {
  LabSettingsModal,
  PatientModal,
  ReportInspectorModal,
  StaffRosterModal,
  TestDetailModal,
} from './components/ClinicalModals';

const STAGE_NEXT: Record<SampleStage, SampleStage> = {
  scheduled: 'collected',
  collected: 'processing',
  processing: 'verified',
  verified: 'verified',
};

export function App() {
  const [preloaderPct, setPreloaderPct] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [route, setRoute] = useState<'home' | 'faqs'>('home');
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [tests, setTests] = useState<DiagnosticTest[]>(INITIAL_TESTS);
  const [reports, setReports] = useState<LabReport[]>(INITIAL_REPORTS);
  const [samples, setSamples] = useState<AppointmentSample[]>(INITIAL_SAMPLES);
  const [activities, setActivities] = useState<LabActivityItem[]>(INITIAL_ACTIVITY);
  const [settings, setSettings] = useState<LabSettings>(() => {
    try {
      const saved = localStorage.getItem('meridian_lab_settings');
      return saved ? (JSON.parse(saved) as LabSettings) : INITIAL_SETTINGS;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  // Active modals
  const [inspectedReportId, setInspectedReportId] = useState<string | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);

  // Brief crisp split-curtain preloader matching Glyphic's signature entry
  useEffect(() => {
    const start = performance.now();
    const duration = 550;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setPreloaderPct(pct);
      if (elapsed < duration) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setPreloaderDone(true), 180);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleNavigate = (nextRoute: 'home' | 'faqs', anchor?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'faqs') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setTimeout(() => {
      if (!anchor || anchor === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById(anchor);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const pushActivity = (
    actor: string,
    action: string,
    target: string,
    type: LabActivityItem['type'],
  ) => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
      2,
      '0',
    )}`;
    setActivities((prev) => [{ id: `act-${Date.now()}`, timestamp: ts, actor, action, target, type }, ...prev]);
  };

  const handleVerifyReport = (reportId: string) => {
    const now = new Date();
    const stamp = `2026-12-09 ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    const target = reports.find((r) => r.id === reportId);
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: 'verified',
              verifiedAt: stamp,
            }
          : r,
      ),
    );
    if (target) {
      setPatients((prev) =>
        prev.map((p) => (p.id === target.patientId ? { ...p, status: 'Verified' } : p)),
      );
      pushActivity(target.doctorName, 'Verified lab report', `${target.reportCode} · ${target.patientName}`, 'report');
    }
  };

  const handleAdvanceSample = (sampleId: string) => {
    const target = samples.find((s) => s.id === sampleId);
    if (!target) return;
    const nextStage = STAGE_NEXT[target.stage];
    setSamples((prev) => prev.map((s) => (s.id === sampleId ? { ...s, stage: nextStage } : s)));
    pushActivity(target.phlebotomist, `Updated specimen to ${nextStage}`, `${target.sampleBarcode} · ${target.patientName}`, 'sample');
  };

  const handleRegisterPatient = (
    data: Omit<Patient, 'id' | 'mrn' | 'lastVisit' | 'activeTests' | 'status'>,
  ) => {
    const num = 4092 + patients.length;
    const newPatient: Patient = {
      ...data,
      id: `pt-${Date.now()}`,
      mrn: `MRN-${num}`,
      lastVisit: '2026-12-09',
      activeTests: 1,
      status: 'Active',
    };
    setPatients((prev) => [newPatient, ...prev]);
    pushActivity('Intake Desk', 'Registered patient', `${newPatient.mrn} · ${newPatient.name}`, 'patient');
  };

  const handleBookAppointment = (payload: {
    patientName: string;
    testCode: string;
    doctorNote: string;
    slot: string;
  }) => {
    const test = tests.find((t) => t.code === payload.testCode) || tests[0];
    const barcode = `SMP-${90245 + samples.length}`;
    const newSample: AppointmentSample = {
      id: `smp-${Date.now()}`,
      sampleBarcode: barcode,
      patientId: 'pt-new',
      patientName: payload.patientName,
      testCode: test.code,
      testName: test.name,
      scheduledTime: payload.slot,
      specimenType: test.sampleType,
      phlebotomist: 'Devon Mercer, PBT',
      bench: `${test.category} Bench`,
      stage: 'scheduled',
      priority: test.status === 'Stat Ready' ? 'STAT' : 'Routine',
    };
    setSamples((prev) => [newSample, ...prev]);
    pushActivity('Phlebotomy Desk', 'Scheduled specimen draw', `${barcode} · ${payload.patientName}`, 'sample');
  };

  const handleUpdateTestStatus = (testId: string, status: TestAvailability) => {
    setTests((prev) => prev.map((t) => (t.id === testId ? { ...t, status } : t)));
  };

  const handleSaveSettings = (next: LabSettings) => {
    setSettings(next);
    try {
      localStorage.setItem('meridian_lab_settings', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const inspectedReport = reports.find((r) => r.id === inspectedReportId) || null;
  const selectedTest = tests.find((t) => t.id === selectedTestId) || null;
  const pendingCount = reports.filter((r) => r.status !== 'verified').length;

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-navy-800 relative">
      <AnimatedScientificBackground variant="ambient" className="fixed inset-0 z-0" />
      {/* Split Preloader Curtain matching Glyphic Bio entry */}
      {!preloaderDone && (
        <div
          className="fixed inset-0 z-[1000] pointer-events-none transition-opacity duration-500"
          style={{ opacity: preloaderPct >= 100 ? 0 : 1 }}
          aria-hidden="true"
        >
          <div className="h-[57%] bg-clinical-curtain absolute flex items-end left-0 right-0 top-0 px-20">
            <div className="text-center w-full relative pb-20">
              <div className="flex justify-center mb-12">
                <BrandMark size="md" className="text-navy-800" />
              </div>
              <div className="relative overflow-clip h-[0.2rem] bg-navy-800/10">
                <div
                  className="h-full bg-medical-500 origin-left transition-transform duration-150"
                  style={{ transform: `scaleX(${preloaderPct / 100})` }}
                />
              </div>
            </div>
          </div>
          <div className="h-[44%] bg-clinical-curtain absolute left-0 right-0 bottom-0 p-20 flex items-end justify-center text-sm text-navy-800">
            <span>({preloaderPct}%)</span>
          </div>
        </div>
      )}

      <Header
        currentRoute={route}
        onNavigate={handleNavigate}
        onOpenRegistration={() => setRegisterModalOpen(true)}
      />

      <main role="main" className="relative z-10 flex-grow">
        {route === 'faqs' ? (
          <ProtocolsFaqPage onBackHome={() => handleNavigate('home', 'top')} />
        ) : (
          <>
            <HeroSection
              onJumpToDashboard={() => handleNavigate('home', 'dashboard')}
              totalReports={reports.length}
              pendingCount={pendingCount}
            />

            <DashboardOperationsSection
              patients={patients}
              reports={reports}
              samples={samples}
              activities={activities}
              onAdvanceSample={handleAdvanceSample}
              onInspectReport={(rep) => setInspectedReportId(rep.id)}
              onOpenRegistration={() => setRegisterModalOpen(true)}
            />

            <StatementAndTelemetrySection />

            <PatientsAndTestsSection
              patients={patients}
              tests={tests}
              staff={INITIAL_STAFF}
              onSelectPatient={(p) => setSelectedPatient(p)}
              onSelectTest={(t) => setSelectedTestId(t.id)}
              onOpenRegistration={() => setRegisterModalOpen(true)}
            />

            <LabReportsCarouselSection
              reports={reports}
              onInspectReport={(rep) => setInspectedReportId(rep.id)}
            />

            <AtmosphericBannerSection />

            <AppointmentsAndSettingsSection
              settings={settings}
              staff={INITIAL_STAFF}
              tests={tests}
              onBookAppointment={handleBookAppointment}
              onOpenSettings={() => setSettingsModalOpen(true)}
              onOpenStaff={() => setStaffModalOpen(true)}
            />
          </>
        )}
      </main>

      <Footer
        settings={settings}
        onNavigate={handleNavigate}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenStaff={() => setStaffModalOpen(true)}
      />

      {/* Interactive Diagnostic Modals */}
      {inspectedReport && (
        <ReportInspectorModal
          report={inspectedReport}
          settings={settings}
          onVerify={handleVerifyReport}
          onClose={() => setInspectedReportId(null)}
        />
      )}

      {selectedPatient && (
        <PatientModal
          mode="detail"
          patient={selectedPatient}
          reports={reports}
          staff={INITIAL_STAFF}
          onRegister={handleRegisterPatient}
          onInspectReport={(rep) => setInspectedReportId(rep.id)}
          onClose={() => setSelectedPatient(null)}
        />
      )}

      {registerModalOpen && (
        <PatientModal
          mode="register"
          reports={reports}
          staff={INITIAL_STAFF}
          onRegister={handleRegisterPatient}
          onInspectReport={(rep) => setInspectedReportId(rep.id)}
          onClose={() => setRegisterModalOpen(false)}
        />
      )}

      {selectedTest && (
        <TestDetailModal
          test={selectedTest}
          onUpdateStatus={handleUpdateTestStatus}
          onClose={() => setSelectedTestId(null)}
        />
      )}

      {settingsModalOpen && (
        <LabSettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setSettingsModalOpen(false)}
        />
      )}

      {staffModalOpen && (
        <StaffRosterModal staff={INITIAL_STAFF} onClose={() => setStaffModalOpen(false)} />
      )}
    </div>
  );
}

export default App;
