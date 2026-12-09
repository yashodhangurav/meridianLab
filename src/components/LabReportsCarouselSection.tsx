import React, { useMemo, useRef, useState } from 'react';
import { LabReport, ReportStatus } from '../types/lab';
import { SplitButton } from './SplitButton';

interface LabReportsCarouselSectionProps {
  reports: LabReport[];
  onInspectReport: (report: LabReport) => void;
}

const REPORT_FILTERS: ('all' | ReportStatus)[] = ['all', 'verified', 'pending', 'critical'];

export const LabReportsCarouselSection: React.FC<LabReportsCarouselSectionProps> = ({
  reports,
  onInspectReport,
}) => {
  const [filter, setFilter] = useState<'all' | ReportStatus>('all');
  const trackRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return reports;
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  const scrollTrack = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 520, behavior: 'smooth' });
  };

  const firstPending = reports.find((r) => r.status !== 'verified') || reports[0];

  return (
    <section className="site-section relative bg-clinical-surface/85 overflow-clip md:min-h-[80rem]">
      <span className="absolute pointer-events-none w-full -top-50" id="reports" />
      <div className="container pt-20 pb-100 md:pb-160">
        {/* Top 6-Col Header matching Glyphic #careers */}
        <div className="mb-60 md:mb-100 laptop:mb-120 md:grid md:grid-cols-2 lg:grid-cols-6 md:gap-x-20 text-navy-800">
          <div className="hidden lg:block lg:col-span-1">
            <span className="h1 mb-0">3</span>
          </div>
          <div className="mb-25 lg:mb-0 lg:col-span-3">
            <h2 className="h1">Lab Reports</h2>
          </div>
          <div className="lg:col-span-2 max-w-[33rem]">
            <p className="opacity-70 mb-0">
              Inspect verified and pending clinical lab reports with parameter-level reference
              ranges, abnormal biomarker indicators, and print-ready exports.
            </p>
          </div>
        </div>

        {/* Hairline Sub-band with Carousel Cards */}
        <div className="relative pt-20 laptop:grid lg:grid-cols-6 lg:gap-x-20">
          <div className="tl !opacity-20" />
          <div className="mb-40 lg:mb-0 flex flex-col gap-y-20">
            <p className="text--dot uppercase mb-0 text-navy-800">Report Queue</p>
            <div className="flex flex-wrap lg:flex-col items-start gap-6">
              {REPORT_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`px-10 py-5 rounded-xs text-xs uppercase font-medium transition-colors ${
                    filter === f
                      ? 'bg-medical-700 text-white'
                      : 'bg-navy-800/10 text-navy-800 hover:bg-navy-800/20'
                  }`}
                >
                  {f === 'all' ? `All (${reports.length})` : f}
                </button>
              ))}
            </div>
          </div>

          <div className="col-span-5">
            <div
              ref={trackRef}
              className="overflow-x-auto pb-15 mb-30 -mx-20 px-20 laptop:ml-0 laptop:pl-0 scroll-smooth"
              style={{ scrollbarWidth: 'none' }}
            >
              <div className="flex">
                {filtered.map((report) => {
                  const abnormalCount = report.parameters.filter((p) => p.flag !== 'normal').length;
                  const statusColor =
                    report.status === 'verified'
                      ? 'text-status-success'
                      : report.status === 'critical'
                        ? 'text-status-error'
                        : 'text-status-warning';
                  const statusText =
                    report.status === 'verified'
                      ? 'Verified'
                      : report.status === 'critical'
                        ? 'Critical Flag'
                        : 'Pending Review';

                  return (
                    <div
                      key={report.id}
                      className="w-[88%] md:w-[49%] laptop:w-[46rem] mr-10 laptop:mr-20 flex-shrink-0 flex flex-col"
                    >
                      <div
                        onClick={() => onInspectReport(report)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onInspectReport(report);
                          }
                        }}
                        className="bg-white rounded-[1rem] relative w-full min-h-[32rem] laptop:min-h-[30.2rem] flex flex-col group overflow-clip flex-grow border border-navy-800/10 cursor-pointer text-left"
                      >
                        <div className="mb-25 flex flex-col flex-grow p-20">
                          <div className="text-xs uppercase text-navy-800/50 mb-10 flex items-center justify-between">
                            <span>{report.reportCode}</span>
                            <span>{report.category}</span>
                          </div>
                          <div className="mb-20">
                            <h3 className="h2 mb-8 text-navy-800">{report.panelName}</h3>
                            <p className="text-base text-medical-600 font-medium mb-0">
                              {report.patientName} · {report.patientMrn}
                            </p>
                          </div>
                          <ul className="mt-auto laptop:m-0 grid gap-y-6 text-sm text-navy-800/65">
                            <li>Ordering Physician: {report.doctorName}</li>
                            <li>Technician: {report.technicianName} · {report.reportedAt}</li>
                          </ul>
                        </div>

                        {/* Sliding Footer Strip matching Glyphic Career Card */}
                        <div className="flex flex-col gap-12 laptop:flex-row laptop:justify-between laptop:items-end laptop:mt-auto relative bg-white z-10 transition-transform duration-300 group-hover:duration-500 ease-custom-in laptop:group-hover:-translate-y-[7.2rem] p-20 laptop:min-h-80 border-t border-navy-800/10">
                          <ul className={`notes-list ${statusColor}`}>
                            <li>
                              <p className="mb-0 font-medium">{statusText}</p>
                            </li>
                          </ul>
                          <div>
                            <p className="mb-0 text-sm text-navy-800/80 font-medium">
                              {abnormalCount === 0
                                ? `${report.parameters.length}/${report.parameters.length} Normal`
                                : `${abnormalCount} Flagged / ${report.parameters.length} Analytes`}
                            </p>
                          </div>
                        </div>

                        {/* Hover Reveal Drawer matching Glyphic Learn More drawer */}
                        <div className="relative laptop:absolute p-20 left-0 bottom-0 w-full bg-clinical-surface z-0 border-t border-navy-800/10">
                          <SplitButton
                            label="Inspect Report"
                            variant="secondary"
                            onClick={(e) => {
                              e.stopPropagation();
                              onInspectReport(report);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Controls matching Glyphic Careers CTA + Prev/Next Buttons */}
            <div className="flex justify-between items-center">
              <SplitButton
                label={
                  firstPending.status !== 'verified' ? 'Review Next Pending' : 'Inspect Latest Report'
                }
                variant="primary"
                size="large"
                className="w-full md:max-w-280"
                onClick={() => onInspectReport(firstPending)}
              />

              <div className="hidden md:flex gap-x-8 ml-auto">
                <SplitButton
                  variant="outline"
                  size="large"
                  icon="arrow-left"
                  iconOnly
                  ariaLabel="Previous reports"
                  onClick={() => scrollTrack(-1)}
                />
                <SplitButton
                  variant="outline"
                  size="large"
                  icon="arrow-right"
                  iconOnly
                  ariaLabel="Next reports"
                  onClick={() => scrollTrack(1)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
