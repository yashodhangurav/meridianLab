import React from 'react';
import { Link } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { SplitButton } from '../components/SplitButton';
import { StatementAndTelemetrySection } from '../components/StatementAndTelemetrySection';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface LandingPageProps {
  totalPatients: number;
  totalDoctors: number;
  totalTests: number;
  totalReports: number;
  pendingReports: number;
  activeSamples: number;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  totalPatients,
  totalDoctors,
  totalTests,
  totalReports,
  pendingReports,
  activeSamples,
}) => {
  useDocumentTitle('Meridian Lab — Diagnostic Lab Report Manager');

  const modules = [
    {
      index: '01',
      route: '/dashboard',
      tag: 'Operations',
      title: 'Dashboard',
      summary: 'Live counts across patients, doctors, tests, samples, and reports directly from MySQL.',
      stat: `${pendingReports} pending`,
    },
    {
      index: '02',
      route: '/patients',
      tag: 'Registry',
      title: 'Patients',
      summary: 'Register, search, edit, and manage patient demographics and medical record numbers.',
      stat: `${totalPatients} patients`,
    },
    {
      index: '03',
      route: '/tests',
      tag: 'Catalog',
      title: 'Lab Tests',
      summary: 'Manage diagnostic panels, categories, decimal pricing, and reference information.',
      stat: `${totalTests} tests`,
    },
    {
      index: '04',
      route: '/reports',
      tag: 'Results',
      title: 'Lab Reports',
      summary: 'Create reports, record separate analyte result rows, verify sign-offs, print, or export.',
      stat: `${totalReports} reports`,
    },
    {
      index: '05',
      route: '/schedule',
      tag: 'Custody',
      title: 'Schedule & Samples',
      summary: 'Book appointments between patients and doctors and track specimen custody stages.',
      stat: `${activeSamples} active samples`,
    },
    {
      index: '06',
      route: '/settings',
      tag: 'Facility',
      title: 'Doctors & Settings',
      summary: 'Manage attending doctors and persist laboratory accreditation and reporting preferences.',
      stat: `${totalDoctors} doctors`,
    },
  ];

  const scrollToOverview = () => {
    const el = document.getElementById('overview');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <HeroSection
        onScrollDown={scrollToOverview}
        totalReports={totalReports}
        pendingCount={pendingReports}
      />

      <StatementAndTelemetrySection />

      <section
        id="overview"
        className="site-section relative overflow-clip bg-gradient-to-b from-[#F5FAFF] via-white to-white"
      >
        <div className="container pt-80 pb-100 lg:pb-140">
          <div className="mb-40 laptop:mb-60 md:grid md:grid-cols-6 md:gap-x-20 text-navy-800">
            <div className="hidden md:block">
              <div className="h1">1</div>
            </div>
            <div className="col-span-5">
              <h2 className="h1 w-full">Platform Modules</h2>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-20">
            {modules.map((mod) => (
              <Link
                key={mod.route}
                to={mod.route}
                className="bg-white rounded-[1rem] border border-navy-800/12 p-20 min-h-[24rem] flex flex-col justify-between group hover:border-medical-500/45 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between text-xs uppercase text-navy-800/55 mb-15">
                    <span className="text--dot">{mod.tag}</span>
                    <span>{mod.index}</span>
                  </div>
                  <h3 className="h2 text-navy-800 mb-12">{mod.title}</h3>
                  <p className="text-sm text-navy-800/70 mb-0">{mod.summary}</p>
                </div>

                <div className="pt-20 mt-20 border-t border-navy-800/10 flex items-center justify-between gap-x-10">
                  <span className="text-xs font-medium text-medical-600">{mod.stat}</span>
                  <SplitButton label="Open" variant="secondary" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
