import { useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import {
  Appointment,
  DashboardSummary,
  Doctor,
  EMPTY_SETTINGS,
  LabReport,
  LabSettings,
  LabTest,
  Patient,
  Sample,
} from './types/lab';
import { labApi } from './api/labApi';
import { AnimatedScientificBackground } from './components/AnimatedScientificBackground';
import { BackendStatusBanner } from './components/BackendStatusBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PatientDetailPage } from './pages/PatientDetailPage';
import { PatientNewPage } from './pages/PatientNewPage';
import { PatientsPage } from './pages/PatientsPage';
import { ProtocolsPage } from './pages/ProtocolsPage';
import { ReportDetailPage } from './pages/ReportDetailPage';
import { ReportsPage } from './pages/ReportsPage';
import { SchedulePage } from './pages/SchedulePage';
import { SettingsPage } from './pages/SettingsPage';
import { TestsPage } from './pages/TestsPage';

const EMPTY_SUMMARY: DashboardSummary = {
  totalPatients: 0,
  totalDoctors: 0,
  totalLabTests: 0,
  totalAppointments: 0,
  totalSamples: 0,
  activeSamples: 0,
  totalReports: 0,
  pendingReports: 0,
  verifiedReports: 0,
  criticalReports: 0,
};

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return null;
}

interface AppLayoutProps {
  settings: LabSettings;
  apiError: string | null;
  loading: boolean;
  onRetry: () => void;
}

function AppLayout({ settings, apiError, loading, onRetry }: AppLayoutProps) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-navy-800 relative">
      {pathname !== '/' && (
        <AnimatedScientificBackground variant="ambient" className="fixed inset-0 z-0" />
      )}

      <Header />

      <main role="main" className="relative z-10 flex-grow">
        {pathname !== '/' && apiError && (
          <div className="container pt-80 lg:pt-70">
            <BackendStatusBanner error={apiError} loading={loading} onRetry={onRetry} />
          </div>
        )}
        <Outlet />
      </main>

      <Footer settings={settings} />
    </div>
  );
}

export function App() {
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [tests, setTests] = useState<LabTest[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [reports, setReports] = useState<LabReport[]>([]);
  const [settings, setSettings] = useState<LabSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    try {
      setLoading(true);
      const [
        summaryRes,
        patientsRes,
        doctorsRes,
        testsRes,
        appointmentsRes,
        samplesRes,
        reportsRes,
        settingsRes,
      ] = await Promise.all([
        labApi.dashboardSummary(),
        labApi.listPatients(),
        labApi.listDoctors(),
        labApi.listLabTests(),
        labApi.listAppointments(),
        labApi.listSamples(),
        labApi.listReports(),
        labApi.getSettings(),
      ]);

      setSummary(summaryRes);
      setPatients(patientsRes);
      setDoctors(doctorsRes);
      setTests(testsRes);
      setAppointments(appointmentsRes);
      setSamples(samplesRes);
      setReports(reportsRes);
      setSettings(settingsRes);
      setApiError(null);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to Spring Boot backend at http://localhost:8080.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route
          element={
            <AppLayout
              settings={settings}
              apiError={apiError}
              loading={loading}
              onRetry={() => void refreshAll()}
            />
          }
        >
          <Route
            path="/"
            element={
              <LandingPage
                totalPatients={summary.totalPatients}
                totalDoctors={summary.totalDoctors}
                totalTests={summary.totalLabTests}
                totalReports={summary.totalReports}
                pendingReports={summary.pendingReports}
                activeSamples={summary.activeSamples}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                summary={summary}
                patients={patients}
                reports={reports}
                appointments={appointments}
                samples={samples}
              />
            }
          />
          <Route path="/patients" element={<PatientsPage patients={patients} />} />
          <Route
            path="/patients/new"
            element={<PatientNewPage doctors={doctors} onRefresh={refreshAll} />}
          />
          <Route
            path="/patients/:id"
            element={
              <PatientDetailPage
                patients={patients}
                reports={reports}
                appointments={appointments}
                samples={samples}
                onRefresh={refreshAll}
              />
            }
          />
          <Route
            path="/tests"
            element={<TestsPage tests={tests} onRefresh={refreshAll} />}
          />
          <Route
            path="/reports"
            element={
              <ReportsPage
                reports={reports}
                patients={patients}
                doctors={doctors}
                onRefresh={refreshAll}
              />
            }
          />
          <Route
            path="/reports/:id"
            element={
              <ReportDetailPage
                reports={reports}
                settings={settings}
                onRefresh={refreshAll}
              />
            }
          />
          <Route
            path="/schedule"
            element={
              <SchedulePage
                patients={patients}
                doctors={doctors}
                tests={tests}
                appointments={appointments}
                samples={samples}
                onRefresh={refreshAll}
              />
            }
          />
          <Route path="/protocols" element={<ProtocolsPage />} />
          <Route path="/faqs" element={<Navigate to="/protocols" replace />} />
          <Route
            path="/settings"
            element={
              <SettingsPage
                settings={settings}
                doctors={doctors}
                onRefresh={refreshAll}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
