import React from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FlaskConical,
  Stethoscope,
  TestTube2,
  Users,
} from 'lucide-react';
import {
  Appointment,
  DashboardSummary,
  LabReport,
  Patient,
  Sample,
} from '../types/lab';
import { formatDateTime, formatEnumLabel } from '../api/labApi';
import { Breadcrumbs } from './Breadcrumbs';
import { SplitButton } from './SplitButton';

interface DashboardOperationsSectionProps {
  summary: DashboardSummary;
  patients: Patient[];
  reports: LabReport[];
  appointments: Appointment[];
  samples: Sample[];
}

export const DashboardOperationsSection: React.FC<DashboardOperationsSectionProps> = ({
  summary,
  patients,
  reports,
  appointments,
  samples,
}) => {
  const recentPatients = patients.slice(0, 5);
  const recentReports = reports.slice(0, 5);
  const activeSamples = samples.filter((s) => s.status !== 'VERIFIED').slice(0, 5);
  const upcomingAppointments = appointments.slice(0, 5);

  const kpis = [
    {
      label: 'Patients',
      value: summary.totalPatients,
      sub: 'Registered records',
      to: '/patients',
      icon: Users,
      tone: 'text-medical-500',
    },
    {
      label: 'Doctors',
      value: summary.totalDoctors,
      sub: 'Attending physicians',
      to: '/settings',
      icon: Stethoscope,
      tone: 'text-teal-600',
    },
    {
      label: 'Lab Tests',
      value: summary.totalLabTests,
      sub: 'Catalog panels',
      to: '/tests',
      icon: FlaskConical,
      tone: 'text-medical-600',
    },
    {
      label: 'Appointments',
      value: summary.totalAppointments,
      sub: 'Scheduled visits',
      to: '/schedule',
      icon: Calendar,
      tone: 'text-navy-700',
    },
    {
      label: 'Active Samples',
      value: summary.activeSamples,
      sub: `${summary.totalSamples} total samples`,
      to: '/schedule',
      icon: TestTube2,
      tone: 'text-teal-600',
    },
    {
      label: 'Pending Reports',
      value: summary.pendingReports,
      sub: `${summary.criticalReports} critical flags`,
      to: '/reports',
      icon: Clock,
      tone: 'text-status-warning',
    },
    {
      label: 'Verified Reports',
      value: summary.verifiedReports,
      sub: `${summary.totalReports} total reports`,
      to: '/reports',
      icon: CheckCircle2,
      tone: 'text-status-success',
    },
  ];

  const totalReportsSafe = Math.max(summary.totalReports, 1);
  const verifiedPct = Math.round((summary.verifiedReports / totalReportsSafe) * 100);
  const criticalPct = Math.round((summary.criticalReports / totalReportsSafe) * 100);
  const pendingOtherCount = Math.max(
    0,
    summary.totalReports - summary.verifiedReports - summary.criticalReports,
  );
  const pendingPct = Math.round((pendingOtherCount / totalReportsSafe) * 100);

  return (
    <section className="site-section bg-white/55 relative overflow-clip min-h-screen">
      <div className="container pt-25 lg:pt-30 pb-100 lg:pb-140">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Dashboard' },
          ]}
        />

        <div className="mb-30 flex flex-col md:flex-row md:items-end justify-between gap-16">
          <div>
            <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
              Live MySQL Overview
            </p>
            <h1 className="h1 text-navy-800 mb-0">Dashboard</h1>
          </div>
          <div className="flex flex-wrap gap-10">
            <SplitButton label="Register Patient" variant="primary" to="/patients/new" />
            <SplitButton label="Manage Doctors" variant="secondary" to="/settings" />
            <SplitButton label="Add Lab Test" variant="outline" to="/tests" />
          </div>
        </div>

        {/* Clean Real-Time KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-12 mb-25">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className="bg-white/95 rounded-[0.9rem] border border-navy-800/12 p-16 hover:border-medical-500/45 transition-colors flex flex-col justify-between min-h-[12rem]"
              >
                <div className="flex items-center justify-between text-[1.1rem] uppercase text-navy-800/55 mb-10">
                  <span>{item.label}</span>
                  <Icon className={`w-[1.5rem] h-[1.5rem] ${item.tone}`} />
                </div>
                <div className="text-[2.8rem] font-medium tracking-tight text-navy-800 leading-none">
                  {item.value}
                </div>
                <div className="text-[1.1rem] text-navy-800/55 mt-6">{item.sub}</div>
              </Link>
            );
          })}
        </div>

        {/* Real Report Verification Distribution */}
        <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 mb-25">
          <div className="flex flex-wrap items-center justify-between gap-10 mb-14">
            <span className="text--dot uppercase text-xs text-navy-800">
              Report Verification Breakdown
            </span>
            <span className="text-xs text-navy-800/60">
              {summary.totalReports} total records in database
            </span>
          </div>

          {summary.totalReports === 0 ? (
            <p className="text-sm text-navy-800/60 mb-0">
              No lab reports recorded yet. Register a patient, add a doctor, and create a report to
              see live verification progress.
            </p>
          ) : (
            <>
              <div className="h-[1.2rem] w-full rounded-full bg-navy-800/10 overflow-hidden flex">
                {verifiedPct > 0 && (
                  <div
                    className="bg-status-success h-full transition-all"
                    style={{ width: `${verifiedPct}%` }}
                  />
                )}
                {pendingPct > 0 && (
                  <div
                    className="bg-status-warning h-full transition-all"
                    style={{ width: `${pendingPct}%` }}
                  />
                )}
                {criticalPct > 0 && (
                  <div
                    className="bg-status-error h-full transition-all"
                    style={{ width: `${criticalPct}%` }}
                  />
                )}
              </div>
              <div className="flex flex-wrap gap-20 mt-10 text-xs text-navy-800/75">
                <span>Verified: {summary.verifiedReports} ({verifiedPct}%)</span>
                <span>Pending / Review: {pendingOtherCount} ({pendingPct}%)</span>
                <span>Critical: {summary.criticalReports} ({criticalPct}%)</span>
              </div>
            </>
          )}
        </div>

        {/* Two-Column Clean Activity Grid */}
        <div className="grid lg:grid-cols-2 gap-20">
          {/* Recent Patients */}
          <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
            <div className="flex items-center justify-between pb-12 mb-12 border-b border-navy-800/10">
              <span className="text--dot uppercase text-xs text-navy-800">Recent Patients</span>
              <Link to="/patients" className="text-xs text-medical-600 hover:underline">
                View all →
              </Link>
            </div>
            {recentPatients.length === 0 ? (
              <p className="text-sm text-navy-800/60 mb-0">
                No patients in database yet.{' '}
                <Link to="/patients/new" className="text-medical-600 hover:underline">
                  Register first patient
                </Link>
                .
              </p>
            ) : (
              <div className="divide-y divide-navy-800/10">
                {recentPatients.map((p) => (
                  <Link
                    key={p.id}
                    to={`/patients/${p.id}`}
                    className="py-10 flex items-center justify-between gap-x-10 hover:text-medical-600 transition-colors text-sm"
                  >
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-navy-800/55">
                        {p.mrn} · {p.age}Y · {p.gender}
                      </div>
                    </div>
                    <span className="text-xs text-navy-800/60">{p.registrationDate}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Lab Reports */}
          <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
            <div className="flex items-center justify-between pb-12 mb-12 border-b border-navy-800/10">
              <span className="text--dot uppercase text-xs text-navy-800">Recent Lab Reports</span>
              <Link to="/reports" className="text-xs text-medical-600 hover:underline">
                View all →
              </Link>
            </div>
            {recentReports.length === 0 ? (
              <p className="text-sm text-navy-800/60 mb-0">
                No lab reports in database yet.{' '}
                <Link to="/reports" className="text-medical-600 hover:underline">
                  Create first report
                </Link>
                .
              </p>
            ) : (
              <div className="divide-y divide-navy-800/10">
                {recentReports.map((rep) => (
                  <Link
                    key={rep.id}
                    to={`/reports/${rep.id}`}
                    className="py-10 flex items-center justify-between gap-x-10 hover:text-medical-600 transition-colors text-sm"
                  >
                    <div>
                      <div className="font-medium">
                        {rep.reportCode} · {rep.panelName || 'Diagnostic Report'}
                      </div>
                      <div className="text-xs text-navy-800/55">
                        {rep.patientName} · {rep.doctorName}
                      </div>
                    </div>
                    <span className="text-xs uppercase font-medium text-navy-800/70">
                      {formatEnumLabel(rep.verificationStatus)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Active Samples */}
          <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
            <div className="flex items-center justify-between pb-12 mb-12 border-b border-navy-800/10">
              <span className="text--dot uppercase text-xs text-navy-800">Active Samples</span>
              <Link to="/schedule" className="text-xs text-medical-600 hover:underline">
                Manage →
              </Link>
            </div>
            {activeSamples.length === 0 ? (
              <p className="text-sm text-navy-800/60 mb-0">No active samples pending processing.</p>
            ) : (
              <div className="divide-y divide-navy-800/10">
                {activeSamples.map((smp) => (
                  <div key={smp.id} className="py-10 flex items-center justify-between gap-x-10 text-sm">
                    <div>
                      <div className="font-medium">{smp.sampleBarcode}</div>
                      <div className="text-xs text-navy-800/55">
                        {smp.patientName} · {smp.testName}
                      </div>
                    </div>
                    <span className="text-xs uppercase text-teal-600 font-medium">
                      {formatEnumLabel(smp.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20">
            <div className="flex items-center justify-between pb-12 mb-12 border-b border-navy-800/10">
              <span className="text--dot uppercase text-xs text-navy-800">Appointments</span>
              <Link to="/schedule" className="text-xs text-medical-600 hover:underline">
                Schedule →
              </Link>
            </div>
            {upcomingAppointments.length === 0 ? (
              <p className="text-sm text-navy-800/60 mb-0">No appointments booked yet.</p>
            ) : (
              <div className="divide-y divide-navy-800/10">
                {upcomingAppointments.map((apt) => (
                  <div key={apt.id} className="py-10 flex items-center justify-between gap-x-10 text-sm">
                    <div>
                      <div className="font-medium">
                        {apt.patientName} — {apt.doctorName}
                      </div>
                      <div className="text-xs text-navy-800/55">
                        {formatDateTime(apt.appointmentDate)} · {apt.appointmentCode}
                      </div>
                    </div>
                    <span className="text-xs uppercase text-navy-800/70 font-medium">
                      {formatEnumLabel(apt.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
