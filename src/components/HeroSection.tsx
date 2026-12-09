import React from 'react';
import { AnimatedScientificBackground } from './AnimatedScientificBackground';
import { SplitButton } from './SplitButton';

interface HeroSectionProps {
  onJumpToDashboard: () => void;
  totalReports: number;
  pendingCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onJumpToDashboard,
  totalReports,
  pendingCount,
}) => {
  return (
    <section
      id="top"
      className="relative site-section min-h-[100svh] lg:h-[113.1rem] overflow-clip bg-transparent"
      data-component="HomeIntroSection"
    >
      <AnimatedScientificBackground variant="hero" className="absolute inset-0 z-0" />

      <div className="container relative z-10 pt-70 lg:pt-20 justify-between lg:grid md:grid-cols-2 md:gap-x-20 h-full">
        <div className="mb-90 lg:mb-0">
          <h1 className="h1 -mt-[0.1em] text-navy-800">
            Clinical
            <br />
            Diagnostic
            <br />
            Lab Manager
          </h1>
          <div className="mt-30 hidden lg:flex items-center gap-x-20 text-sm text-navy-800/70">
            <span className="text--dot uppercase">CLIA · ISO 15189</span>
            <span>{totalReports} Active Reports</span>
            <span className="text-medical-500 font-medium">{pendingCount} Pending Sign-Off</span>
          </div>
        </div>

        <div className="flex justify-between gap-x-10 laptop:gap-x-30 items-start">
          <div className="flex-grow">
            <div className="h3 mb-20 w-full max-w-400 text-navy-800">
              Precision laboratory operations with unified patient intake, sample tracking, and{' '}
              <u className="decoration-medical-500 underline-offset-4">
                verified diagnostic reporting
              </u>
              .
            </div>
            <div>
              <SplitButton
                label="Open Dashboard"
                variant="primary"
                icon="arrow-right"
                href="#dashboard"
                onClick={(e) => {
                  e.preventDefault();
                  onJumpToDashboard();
                }}
              />
            </div>
          </div>

          <div className="hidden lg:block">
            <SplitButton
              label="Scroll"
              variant="outline"
              icon="arrow-down"
              href="#dashboard"
              className="opacity-30 hover:opacity-80 btn--scroll-down"
              onClick={(e) => {
                e.preventDefault();
                onJumpToDashboard();
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
