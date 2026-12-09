import React, { useState } from 'react';
import { Activity, CheckCircle2, Clock, FlaskConical, Users } from 'lucide-react';
import { WEEKLY_TEST_STATS } from '../data/mockLabData';
import {
  AppointmentSample,
  LabActivityItem,
  LabReport,
  Patient,
  SampleStage,
} from '../types/lab';
import { SplitButton } from './SplitButton';

interface DashboardOperationsSectionProps {
  patients: Patient[];
  reports: LabReport[];
  samples: AppointmentSample[];
  activities: LabActivityItem[];
  onAdvanceSample: (sampleId: string) => void;
  onInspectReport: (report: LabReport) => void;
  onOpenRegistration: () => void;
}

const STAGE_ITEMS = [
  {
    id: 1,
    title: 'Live Lab Metrics',
    description:
      'Monitor total patients, diagnostic test volume, pending reviews, and verified report throughput across all active laboratory benches.',
  },
  {
    id: 2,
    title: 'Sample & Appointment Pipeline',
    description:
      'Track specimen barcode custody in real time from scheduled phlebotomy intake through centrifugation, analyzer run, and sign-off.',
  },
  {
    id: 3,
    title: 'Pathologist Verification',
    description:
      'Automated reference-range checks highlight borderline and critical values for rapid clinician review and verified report release.',
  },
];

const NEXT_STAGE_LABEL: Record<SampleStage, string> = {
  scheduled: 'Mark Collected',
  collected: 'Start Assay',
  processing: 'Complete QC',
  verified: 'Verified',
};

export const DashboardOperationsSection: React.FC<DashboardOperationsSectionProps> = ({
  patients,
  reports,
  samples,
  activities,
  onAdvanceSample,
  onInspectReport,
  onOpenRegistration,
}) => {
  const [activeStage, setActiveStage] = useState<number>(1);

  const verifiedCount = reports.filter((r) => r.status === 'verified').length;
  const pendingCount = reports.filter((r) => r.status !== 'verified').length;
  const totalPatientsDisplay = 1475 + patients.length;
  const totalTestsDisplay = 4910 + reports.length;
  const queueReports = reports.filter((r) => r.status !== 'verified');
  const maxStat = Math.max(...WEEKLY_TEST_STATS.map((d) => d.conducted));

  const progressFraction = activeStage === 1 ? 0.34 : activeStage === 2 ? 0.67 : 1;

  return (
    <section className="site-section bg-white/80 relative overflow-clip">
      <span className="absolute pointer-events-none w-full -top-50" id="dashboard" />
      <div className="container pt-20 pb-100 lg:pb-140">
        {/* Top 6-col Heading Band matching Glyphic Section 1 */}
        <div className="mb-35 laptop:mb-50 md:grid md:grid-cols-6 md:gap-x-20">
          <div className="hidden md:block">
            <div className="h1 text-navy-800">1</div>
          </div>
          <div className="col-span-5">
            <h2 className="h1 w-full text-navy-800">Clinical Operations</h2>
          </div>
        </div>

        {/* Metadata Strip with Hairline */}
        <div className="relative pt-12 mb-30 md:grid md:grid-cols-2 lg:grid-cols-6 md:gap-x-20">
          <span className="tl !opacity-20" />
          <div className="hidden lg:block col-span-1">
            <p className="mb-0 text-navy-800">1</p>
          </div>
          <div className="mb-10 md:mb-0 lg:col-span-2">
            <p className="text--dot mb-0 uppercase text-navy-800">Dashboard</p>
          </div>
          <div className="lg:col-span-2 max-w-[34rem] pr-15">
            <p className="opacity-70 mb-0 text-navy-800">
              Real-time diagnostic metrics, specimen tracking, and pathologist verification queues in
              one unified workspace.
            </p>
          </div>
          <div className="hidden lg:block col-span-1 justify-self-end">
            <p className="mb-0 text-navy-800 font-medium">CLIA · 2026</p>
          </div>
        </div>

        {/* 50/50 Split Content with Center Vertical Hairline */}
        <div className="relative pb-40">
          <span
            className="hidden md:block absolute h-full w-1 left-1/2 -ml-10 vertical-progress-line"
            style={{ ['--progress' as string]: progressFraction }}
          />
          <span className="bl !w-auto !-left-20 !-right-20" />

          <div className="md:grid md:grid-cols-2 md:gap-x-20 relative items-start">
            {/* LEFT SHOWCASE STAGE (replaces 3D stage with live clinical telemetry panel) */}
            <div className="mb-40 md:mb-0 md:pr-20">
              <div className="relative bg-clinical-surface border border-navy-800/15 rounded-[1rem] p-16 min-h-[42rem] flex flex-col justify-between overflow-hidden">
                {/* Corner Frosted Telemetry Badges matching Glyphic Stage 1 markers */}
                <div className="flex items-center justify-between mb-14">
                  <div className="flex items-center gap-x-8">
                    <span className="inline-flex items-center justify-center size-32 rounded-sm bg-medical-700 text-white text-sm font-medium">
                      {activeStage}
                    </span>
                    <span className="text-sm font-medium uppercase tracking-tight text-navy-800">
                      {STAGE_ITEMS[activeStage - 1].title}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-x-6 py-5 px-10 rounded-sm bg-white/80 backdrop-blur-sm border border-navy-800/10 text-xs text-navy-800">
                    <span className="size-8 rounded-full bg-teal-500 inline-block" />
                    <span>LIVE SYNC</span>
                  </div>
                </div>

                {activeStage === 1 && (
                  <div className="flex flex-col gap-y-12 flex-grow justify-between">
                    {/* 4 Core KPI Cells */}
                    <div className="grid grid-cols-2 gap-10">
                      <div className="bg-white rounded-[0.7rem] p-15 border border-navy-800/10">
                        <div className="flex items-center justify-between mb-8 text-navy-800/60 text-xs uppercase">
                          <span>Total Patients</span>
                          <Users className="w-[1.5rem] h-[1.5rem] text-medical-500" />
                        </div>
                        <div className="text-[3rem] font-medium tracking-tight text-navy-800">
                          {totalPatientsDisplay.toLocaleString()}
                        </div>
                        <div className="text-xs text-teal-600 mt-4">+18 registered today</div>
                      </div>

                      <div className="bg-white rounded-[0.7rem] p-15 border border-navy-800/10">
                        <div className="flex items-center justify-between mb-8 text-navy-800/60 text-xs uppercase">
                          <span>Tests Conducted</span>
                          <FlaskConical className="w-[1.5rem] h-[1.5rem] text-medical-500" />
                        </div>
                        <div className="text-[3rem] font-medium tracking-tight text-navy-800">
                          {totalTestsDisplay.toLocaleString()}
                        </div>
                        <div className="text-xs text-navy-800/60 mt-4">976 assays last 24h</div>
                      </div>

                      <div className="bg-white rounded-[0.7rem] p-15 border border-navy-800/10">
                        <div className="flex items-center justify-between mb-8 text-navy-800/60 text-xs uppercase">
                          <span>Pending Reports</span>
                          <Clock className="w-[1.5rem] h-[1.5rem] text-status-warning" />
                        </div>
                        <div className="text-[3rem] font-medium tracking-tight text-status-warning">
                          {pendingCount}
                        </div>
                        <div className="text-xs text-navy-800/60 mt-4">Awaiting pathologist sign-off</div>
                      </div>

                      <div className="bg-white rounded-[0.7rem] p-15 border border-navy-800/10">
                        <div className="flex items-center justify-between mb-8 text-navy-800/60 text-xs uppercase">
                          <span>Verified Reports</span>
                          <CheckCircle2 className="w-[1.5rem] h-[1.5rem] text-status-success" />
                        </div>
                        <div className="text-[3rem] font-medium tracking-tight text-status-success">
                          {(4872 + verifiedCount).toLocaleString()}
                        </div>
                        <div className="text-xs text-status-success mt-4">99.4% within SLA target</div>
                      </div>
                    </div>

                    {/* Weekly Diagnostic Volume Chart */}
                    <div className="bg-white rounded-[0.7rem] p-15 border border-navy-800/10">
                      <div className="flex items-center justify-between mb-12">
                        <span className="text-xs uppercase font-medium text-navy-800 flex items-center gap-x-6">
                          <Activity className="w-[1.4rem] h-[1.4rem] text-medical-500" />
                          7-Day Test Volume & Verification
                        </span>
                        <div className="flex items-center gap-x-12 text-xs text-navy-800/70">
                          <span className="flex items-center gap-x-4">
                            <span className="size-8 rounded-full bg-medical-500 inline-block" />
                            Conducted
                          </span>
                          <span className="flex items-center gap-x-4">
                            <span className="size-8 rounded-full bg-teal-500 inline-block" />
                            Verified
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-x-8 items-end h-[8.5rem] pt-6">
                        {WEEKLY_TEST_STATS.map((item) => {
                          const totalH = Math.round((item.conducted / maxStat) * 100);
                          const verH = Math.round((item.verified / maxStat) * 100);
                          return (
                            <div key={item.day} className="flex flex-col items-center h-full justify-end">
                              <div className="w-full flex items-end justify-center gap-x-2 h-[6.4rem]">
                                <div
                                  className="w-[1.1rem] rounded-t-[0.2rem] bg-medical-500/85 transition-all duration-500"
                                  style={{ height: `${totalH}%` }}
                                  title={`${item.day}: ${item.conducted} conducted`}
                                />
                                <div
                                  className="w-[1.1rem] rounded-t-[0.2rem] bg-teal-500/90 transition-all duration-500"
                                  style={{ height: `${verH}%` }}
                                  title={`${item.day}: ${item.verified} verified`}
                                />
                              </div>
                              <span className="text-[1.1rem] text-navy-800/60 mt-6">{item.day}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recent Patient Activity Feed */}
                    <div className="bg-white rounded-[0.7rem] p-15 border border-navy-800/10">
                      <div className="text-xs uppercase font-medium text-navy-800/60 mb-10">
                        Recent Patient & Lab Activity
                      </div>
                      <div className="divide-y divide-navy-800/10">
                        {activities.slice(0, 4).map((act) => (
                          <div
                            key={act.id}
                            className="py-6 flex items-center justify-between gap-x-10 text-sm"
                          >
                            <div className="truncate">
                              <span className="font-medium text-navy-800">{act.actor}</span>{' '}
                              <span className="text-navy-800/70">{act.action}:</span>{' '}
                              <span className="text-medical-600">{act.target}</span>
                            </div>
                            <span className="text-xs text-navy-800/50 flex-shrink-0">
                              {act.timestamp}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeStage === 2 && (
                  <div className="flex flex-col gap-y-12 flex-grow">
                    <div className="flex items-center justify-between text-xs uppercase text-navy-800/60 pb-6 border-b border-navy-800/15">
                      <span>Sample Barcode / Patient</span>
                      <span>Specimen & Bench</span>
                      <span>Custody Action</span>
                    </div>
                    {samples.map((smp) => {
                      const stageColor =
                        smp.stage === 'verified'
                          ? 'bg-status-success-bg text-status-success border-status-success-border'
                          : smp.stage === 'processing'
                            ? 'bg-medical-50 text-medical-600 border-medical-200'
                            : smp.stage === 'collected'
                              ? 'bg-teal-50 text-teal-600 border-teal-100'
                              : 'bg-status-warning-bg text-status-warning border-status-warning-border';

                      return (
                        <div
                          key={smp.id}
                          className="bg-white rounded-[0.7rem] p-12 border border-navy-800/10 flex flex-col sm:flex-row sm:items-center justify-between gap-10"
                        >
                          <div>
                            <div className="flex items-center gap-x-8">
                              <span className="font-medium text-sm text-navy-800">
                                {smp.sampleBarcode}
                              </span>
                              {smp.priority === 'STAT' && (
                                <span className="px-6 py-2 rounded-xs text-[1.1rem] bg-status-error-bg text-status-error border border-status-error-border font-medium">
                                  STAT
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-navy-800/80 mt-2">
                              {smp.patientName} · <span className="opacity-70">{smp.testName}</span>
                            </div>
                            <div className="text-xs text-navy-800/50 mt-2">
                              {smp.scheduledTime} · {smp.specimenType} · {smp.bench}
                            </div>
                          </div>

                          <div className="flex items-center gap-x-8 flex-shrink-0">
                            <span
                              className={`px-8 py-4 rounded-xs text-xs uppercase border font-medium ${stageColor}`}
                            >
                              {smp.stage}
                            </span>
                            {smp.stage !== 'verified' && (
                              <button
                                type="button"
                                onClick={() => onAdvanceSample(smp.id)}
                                className="px-10 py-5 rounded-xs text-xs font-medium bg-navy-800 text-white hover:bg-medical-600 transition-colors"
                              >
                                {NEXT_STAGE_LABEL[smp.stage]}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeStage === 3 && (
                  <div className="flex flex-col gap-y-12 flex-grow">
                    <div className="text-xs uppercase text-navy-800/60 pb-6 border-b border-navy-800/15 flex justify-between">
                      <span>Pending & Critical Verification Queue</span>
                      <span>{queueReports.length} Requiring Review</span>
                    </div>

                    {queueReports.length === 0 ? (
                      <div className="bg-white rounded-[0.7rem] p-30 text-center border border-navy-800/10 my-auto">
                        <CheckCircle2 className="w-[3.2rem] h-[3.2rem] text-status-success mx-auto mb-10" />
                        <p className="font-medium text-navy-800 mb-4">All pending reports verified</p>
                        <p className="text-sm text-navy-800/60">
                          Every diagnostic assay in this shift has received pathologist sign-off.
                        </p>
                      </div>
                    ) : (
                      queueReports.map((rep) => {
                        const abnormalCount = rep.parameters.filter((p) => p.flag !== 'normal').length;
                        return (
                          <div
                            key={rep.id}
                            className="bg-white rounded-[0.7rem] p-15 border border-navy-800/10 flex flex-col gap-y-10"
                          >
                            <div className="flex items-start justify-between gap-x-10">
                              <div>
                                <div className="text-xs text-navy-800/60">
                                  {rep.reportCode} · {rep.patientMrn}
                                </div>
                                <div className="font-medium text-lg text-navy-800 mt-2">
                                  {rep.patientName} — {rep.panelName}
                                </div>
                                <div className="text-xs text-navy-800/60 mt-4">
                                  Tech: {rep.technicianName} · Physician: {rep.doctorName}
                                </div>
                              </div>
                              <span
                                className={`px-8 py-4 rounded-xs text-xs font-medium uppercase border ${
                                  rep.status === 'critical'
                                    ? 'bg-status-error-bg text-status-error border-status-error-border'
                                    : 'bg-status-warning-bg text-status-warning border-status-warning-border'
                                }`}
                              >
                                {rep.status === 'critical' ? 'Critical Flag' : 'Pending Review'}
                              </span>
                            </div>

                            <div className="flex items-center justify-between pt-8 border-t border-navy-800/10">
                              <span className="text-xs text-navy-800/70">
                                {abnormalCount} of {rep.parameters.length} parameters outside reference range
                              </span>
                              <SplitButton
                                label="Inspect & Verify"
                                variant="secondary"
                                onClick={() => onInspectReport(rep)}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT INTERACTIVE 3-ITEM NUMBERED ACCORDION matching Glyphic Section 1 */}
            <div className="md:pl-20">
              <div className="accordion mb-25 md:mb-30">
                {STAGE_ITEMS.map((item) => {
                  const isActive = activeStage === item.id;
                  return (
                    <div key={item.id} className="relative">
                      <span className="tl !opacity-20 md:!w-auto md:-left-20 md:right-0" />
                      <button
                        type="button"
                        onClick={() => setActiveStage(item.id)}
                        className="w-full text-left pt-15 pb-30 lg:pt-15 cursor-pointer transition-opacity duration-300"
                      >
                        <div className="flex relative leading-[1.05] items-start pr-25">
                          <span
                            className={`title-counter transition duration-300 ${
                              isActive ? 'is-active opacity-100' : 'border-navy-800 text-navy-800 opacity-20'
                            }`}
                          >
                            {item.id}
                          </span>
                          <h3
                            className={`h2 transition-opacity duration-300 ${
                              isActive ? 'opacity-100 text-navy-800' : 'opacity-25 text-navy-800'
                            }`}
                          >
                            {item.title}
                          </h3>
                          <span
                            className={`title-dot transition-opacity duration-300 ${
                              isActive ? 'opacity-100 text-medical-500' : 'opacity-20 text-navy-800'
                            }`}
                          />
                        </div>
                        <div
                          className={`mt-15 max-w-400 transition-all duration-300 text-navy-800 ${
                            isActive ? 'opacity-75 max-h-[20rem]' : 'opacity-0 max-h-0 overflow-hidden'
                          }`}
                        >
                          {item.description}
                        </div>
                      </button>
                    </div>
                  );
                })}
                <div className="relative hidden md:block">
                  <span className="tl !opacity-20 md:!w-auto md:-left-20 md:right-0" />
                </div>
              </div>

              <div className="pt-10">
                <SplitButton
                  label="Register Patient"
                  variant="primary"
                  size="large"
                  className="w-full md:max-w-240"
                  onClick={onOpenRegistration}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
