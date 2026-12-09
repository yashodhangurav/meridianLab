import React, { useState } from 'react';
import { AmbientLabCanvas } from './AmbientLabCanvas';

const TELEMETRY_PHASES = [
  {
    id: 1,
    phase: 'SPECIMEN ACCESSIONING',
    detail: 'BARCODE CUSTODY & PHLEBOTOMY INTAKE',
  },
  {
    id: 2,
    phase: 'AUTOMATED ANALYZER RUN',
    detail: 'REAL-TIME QC & BIOMARKER QUANTIFICATION',
  },
  {
    id: 3,
    phase: 'PATHOLOGIST SIGN-OFF',
    detail: 'DUAL-VERIFIED CLINICAL REPORT RELEASE',
  },
];

export const StatementAndTelemetrySection: React.FC = () => {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const active = TELEMETRY_PHASES[phaseIdx];

  return (
    <>
      {/* SECTION 3 — Editorial Statement + Metadata Strip (matches Glyphic block_4) */}
      <section className="site-section bg-white/80">
        <div className="container py-20 lg:py-40">
          <div className="h1 mb-100 md:mb-140 -tracking-[0.03em] md:-tracking-[0.04em] max-w-[120rem] text-navy-800">
            Unified diagnostic reporting integrates{' '}
            <u className="decoration-medical-500 underline-offset-4">structured reference ranges</u>
            , automated abnormal flagging, and verified{' '}
            <u className="decoration-teal-500 underline-offset-4">clinician-ready PDF output.</u>
          </div>

          <div className="md:grid md:grid-cols-6 gap-x-20 text-navy-800">
            <div className="hidden md:block col-span-1">
              <p className="mb-0">1</p>
            </div>
            <div className="col-span-4">
              <p className="text--dot mb-0 uppercase">Meridian Clinical Diagnostics</p>
            </div>
            <div className="col-span-1 justify-self-end hidden md:block">
              <p className="mb-0">ISO 15189</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — Full-Viewport Dark Telemetry Showcase (matches Glyphic block_5) */}
      <section
        data-header-theme="light"
        className="site-section h-[82vh] min-h-[54rem] text-[#E8EFFB] overflow-clip relative bg-navy-900 grid"
      >
        <div className="col-start-1 col-end-1 row-start-1 row-end-1 w-full h-full">
          <AmbientLabCanvas mode="telemetry" />
        </div>

        <div className="col-start-1 col-end-1 row-start-1 row-end-1 relative z-10 flex flex-col justify-center">
          <div className="container grid grid-cols-6 gap-x-10 lg:gap-x-20 w-full items-center">
            <div className="col-span-1 flex">
              <button
                type="button"
                onClick={() => setPhaseIdx((p) => (p + 1) % TELEMETRY_PHASES.length)}
                className="flex items-center min-w-32 min-h-32 justify-center py-5 px-12 backdrop-blur-sm rounded-sm bg-white/10 border border-white/15 hover:bg-medical-500/40 transition-colors"
                title="Cycle laboratory telemetry stage"
              >
                <span className="mb-0 font-medium">{active.id}</span>
              </button>
            </div>

            <div className="col-span-5 md:col-span-3 flex">
              <div
                key={`phase-${active.id}`}
                className="flex items-center min-h-32 w-full py-5 px-12 backdrop-blur-sm rounded-sm bg-white/10 border border-white/15 hud-reveal"
              >
                <p className="mb-0 uppercase truncate w-full tracking-wide text-sm md:text-base">
                  {active.phase}
                </p>
              </div>
            </div>

            <div className="col-span-6 md:col-span-2 mt-10 md:mt-0">
              <div className="flex md:justify-end">
                <div
                  key={`detail-${active.id}`}
                  className="flex items-center min-h-32 py-5 px-12 backdrop-blur-sm rounded-sm bg-white/10 border border-white/15 hud-reveal"
                >
                  <p className="mb-0 uppercase truncate text-xs md:text-sm text-teal-100">
                    {active.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle bottom stage switcher */}
          <div className="container mt-40 flex items-center gap-x-8">
            {TELEMETRY_PHASES.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPhaseIdx(idx)}
                className={`px-12 py-6 rounded-xs text-xs uppercase border transition-colors ${
                  idx === phaseIdx
                    ? 'bg-medical-500 text-white border-medical-500'
                    : 'bg-white/5 text-white/70 border-white/15 hover:bg-white/15'
                }`}
              >
                0{t.id} · {t.phase}
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
