import React, { useMemo, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { DiagnosticTest, Patient, PatientStatus, StaffMember, TestCategory } from '../types/lab';
import { BrandMark } from './BrandMark';
import { SplitButton } from './SplitButton';

interface PatientsAndTestsSectionProps {
  patients: Patient[];
  tests: DiagnosticTest[];
  staff: StaffMember[];
  onSelectPatient: (patient: Patient) => void;
  onSelectTest: (test: DiagnosticTest) => void;
  onOpenRegistration: () => void;
}

const PATIENT_FILTERS: ('All' | PatientStatus)[] = [
  'All',
  'Active',
  'Pending Report',
  'Verified',
];

const TEST_CATEGORIES: ('All' | TestCategory)[] = [
  'All',
  'Hematology',
  'Biochemistry',
  'Endocrinology',
  'Immunology',
  'Microbiology',
];

export const PatientsAndTestsSection: React.FC<PatientsAndTestsSectionProps> = ({
  patients,
  tests,
  staff,
  onSelectPatient,
  onSelectTest,
  onOpenRegistration,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PatientStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TestCategory>('All');

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.referringDoctor.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [patients, query, statusFilter]);

  const filteredTests = useMemo(() => {
    return tests.filter((t) => categoryFilter === 'All' || t.category === categoryFilter);
  }, [tests, categoryFilter]);

  const doctorsCount = staff.filter((s) => s.role === 'Doctor').length;
  const techsCount = staff.filter((s) => s.role === 'Lab Technician').length;

  return (
    <section className="site-section bg-white/80 relative overflow-clip">
      <span className="absolute pointer-events-none w-full -top-50" id="patients" />
      <div className="container pt-100">
        {/* Top Centered Monumental Heading matching Glyphic #about-us */}
        <div>
          <div className="flex w-full justify-center mb-40 lg:mb-10">
            <div className="flex items-center min-w-32 min-h-32 justify-center max-w-full py-5 px-12 backdrop-blur-sm rounded-sm bg-navy-800/10 border border-white/20 text-navy-800">
              <BrandMark size="sm" />
            </div>
          </div>

          <div className="relative text-center pb-100 md:pb-160">
            <div className="relative text-center">
              <h2 className="h1 h1--large -mx-10 text-navy-800">
                Patient & Test
                <br />
                Management
              </h2>
              <span className="bl !bottom-[0.5em] laptop:!bottom-[1em] !opacity-20 hidden md:block" />
            </div>
          </div>
        </div>

        {/* Sub-band 2: Registry & Test Catalog with Center Vertical Hairline */}
        <div className="relative pt-20 pb-100 md:pb-160">
          <span className="h-full w-1 absolute opacity-20 bg-current top-0 left-1/2 -ml-10 hidden md:block" />
          <span className="tl !opacity-20" />

          {/* 12-Col Metadata Row */}
          <div className="mb-60 md:mb-100 md:grid md:grid-cols-2 lg:grid-cols-12 md:gap-x-20 text-navy-800">
            <div className="hidden lg:block col-span-2">
              <div className="mb-0">2</div>
            </div>
            <div className="mb-13 md:mb-0 lg:col-span-4">
              <div className="text--dot mb-0 uppercase">Patient & Test Registry</div>
            </div>
            <div className="mb-10 lg:col-span-4 max-w-[36rem]">
              <p className="opacity-70 mb-0">
                Search registered patients, filter active report statuses, and manage accredited
                diagnostic test panels across every clinical specialty.
              </p>
            </div>
            <div className="hidden lg:block col-span-2 justify-self-end">
              <p className="mb-0 whitespace-nowrap font-medium">99.8% TAT</p>
            </div>
          </div>

          {/* 50/50 Sticky Left Card & Right Registry */}
          <div className="md:grid md:grid-cols-2 md:gap-x-20 items-start">
            {/* Sticky Left Portrait Clinical Roster Card matching Glyphic sticky portrait */}
            <div className="mb-60 md:mb-0 md:sticky md:top-70">
              <div className="mx-auto md:mx-0 aspect-[183/237] max-w-[26rem] lg:max-w-[28rem] rounded-[0.7rem] lg:rounded flex flex-col justify-between p-20 text-white overflow-clip relative bg-gradient-to-br from-navy-800 via-medical-700 to-teal-600">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider opacity-80">
                  <span>Clinical Roster</span>
                  <span>On Shift</span>
                </div>

                <div className="my-auto py-20">
                  <BrandMark size="md" className="text-white mb-15" />
                  <div className="grid grid-cols-2 gap-10 pt-15 border-t border-white/20">
                    <div>
                      <div className="text-[2.8rem] font-medium leading-none">{doctorsCount}</div>
                      <div className="text-xs opacity-75 mt-4">Pathologists</div>
                    </div>
                    <div>
                      <div className="text-[2.8rem] font-medium leading-none">{techsCount}</div>
                      <div className="text-xs opacity-75 mt-4">Lab Techs</div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenRegistration}
                  className="w-full py-10 px-12 rounded-xs bg-white/15 hover:bg-white/25 border border-white/20 text-xs uppercase font-medium flex items-center justify-center gap-x-6 transition-colors"
                >
                  <UserPlus className="w-[1.4rem] h-[1.4rem]" />
                  <span>Register Patient</span>
                </button>
              </div>
            </div>

            {/* Right Column: Patient Directory + Test Catalog */}
            <div className="relative md:pl-20">
              <div className="relative pb-60">
                <span className="bl !opacity-20 !w-auto !-left-20 right-0" />
                <div className="mb-20 flex flex-wrap items-end justify-between gap-12">
                  <h3 className="h1 -mt-[0.1em] text-navy-800">Patient Directory</h3>
                  <SplitButton
                    label="New Patient"
                    variant="primary"
                    onClick={onOpenRegistration}
                  />
                </div>

                {/* Search & Status Filters */}
                <div className="mb-25 flex flex-col gap-y-15">
                  <div className="relative flex items-center border-b border-navy-800/20 focus-within:border-medical-500 transition-colors">
                    <Search className="w-[1.6rem] h-[1.6rem] text-navy-800/40 mr-10 flex-shrink-0" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search patient name, MRN, or doctor..."
                      className="w-full bg-transparent py-10 text-base text-navy-800 placeholder:text-navy-800/40 outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-6">
                    {PATIENT_FILTERS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-12 py-6 rounded-xs text-xs font-medium transition-colors ${
                          statusFilter === st
                            ? 'bg-medical-700 text-white'
                            : 'bg-navy-800/10 text-navy-800 hover:bg-navy-800/20'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hairline Patient Listing */}
                <div className="divide-y divide-navy-800/15 border-t border-b border-navy-800/15">
                  {filteredPatients.length === 0 ? (
                    <div className="py-25 text-sm text-navy-800/60">
                      No matching patients found. Clear filter or register a new patient.
                    </div>
                  ) : (
                    filteredPatients.map((patient) => {
                      const badgeCls =
                        patient.status === 'Verified'
                          ? 'bg-status-success-bg text-status-success border-status-success-border'
                          : patient.status === 'Pending Report'
                            ? 'bg-status-warning-bg text-status-warning border-status-warning-border'
                            : 'bg-medical-50 text-medical-600 border-medical-200';
                      return (
                        <button
                          key={patient.id}
                          type="button"
                          onClick={() => onSelectPatient(patient)}
                          className="w-full text-left py-14 flex items-center justify-between gap-x-12 hover:bg-clinical-surface px-8 -mx-8 rounded-xs transition-colors group"
                        >
                          <div>
                            <div className="flex items-center gap-x-8">
                              <span className="font-medium text-navy-800 group-hover:text-medical-600 transition-colors">
                                {patient.name}
                              </span>
                              <span className="text-xs text-navy-800/50">{patient.mrn}</span>
                            </div>
                            <div className="text-xs text-navy-800/60 mt-4">
                              {patient.age}Y · {patient.gender} · {patient.bloodGroup} ·{' '}
                              {patient.referringDoctor}
                            </div>
                          </div>

                          <div className="flex items-center gap-x-10 flex-shrink-0">
                            <span className={`px-8 py-3 rounded-xs text-xs border ${badgeCls}`}>
                              {patient.status}
                            </span>
                            <span className="text-xs text-navy-800/40 group-hover:text-medical-600">
                              Details →
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* TEST MANAGEMENT CATALOG & HORIZONTAL MARQUEE matching Patent Strategy block */}
              <div id="tests" className="pt-20">
                <div className="grid gap-15 md:grid-cols-2 mb-25">
                  <div>
                    <p className="text--dot uppercase mb-0 text-navy-800">Test Management</p>
                  </div>
                  <div>
                    <p className="mb-0 text-navy-800/70 max-w-300">
                      Accredited diagnostic assays across hematology, biochemistry, and
                      endocrinology. Click any panel to inspect protocol details.
                    </p>
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-6 mb-20">
                  {TEST_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-10 py-5 rounded-xs text-xs transition-colors ${
                        categoryFilter === cat
                          ? 'bg-teal-600 text-white'
                          : 'bg-navy-800/10 text-navy-800 hover:bg-navy-800/20'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Interactive Test Cards Strip (also supports continuous marquee look when unfiltered) */}
                {categoryFilter === 'All' ? (
                  <div className="overflow-clip -mx-20 px-20 mb-25">
                    <div className="marquee-track gap-x-6">
                      {[...tests, ...tests].map((tst, idx) => (
                        <button
                          key={`${tst.id}-${idx}`}
                          type="button"
                          onClick={() => onSelectTest(tst)}
                          className="py-10 px-14 rounded-xs text-left text-navy-800 bg-navy-800/10 hover:text-white hover:bg-medical-700 transition-colors text-sm flex-shrink-0 min-w-[20rem]"
                        >
                          <span className="block font-medium">{tst.code} · {tst.category}</span>
                          <span className="block text-xs opacity-65 mt-4 truncate max-w-[22rem]">
                            {tst.name} ({tst.turnaroundTime})
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Compact Filterable Diagnostic Test Grid */}
                <div className="grid sm:grid-cols-2 gap-10">
                  {filteredTests.map((tst) => {
                    const stCls =
                      tst.status === 'Stat Ready'
                        ? 'text-teal-600 bg-teal-50 border-teal-100'
                        : tst.status === 'Maintenance'
                          ? 'text-status-warning bg-status-warning-bg border-status-warning-border'
                          : 'text-medical-600 bg-medical-50 border-medical-200';
                    return (
                      <button
                        key={tst.id}
                        type="button"
                        onClick={() => onSelectTest(tst)}
                        className="text-left p-14 rounded-[0.7rem] border border-navy-800/15 hover:border-medical-500 bg-clinical-surface/60 hover:bg-white transition-all"
                      >
                        <div className="flex items-center justify-between gap-x-8 mb-6">
                          <span className="text-xs font-medium text-navy-800/60">{tst.code}</span>
                          <span className={`px-6 py-2 rounded-xs text-[1.1rem] border ${stCls}`}>
                            {tst.status}
                          </span>
                        </div>
                        <div className="font-medium text-navy-800 text-sm mb-4">{tst.name}</div>
                        <div className="text-xs text-navy-800/60">
                          {tst.sampleType} · TAT {tst.turnaroundTime}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
