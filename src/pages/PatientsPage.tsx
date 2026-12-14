import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus } from 'lucide-react';
import { Patient, PatientStatus } from '../types/lab';
import { formatEnumLabel } from '../api/labApi';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SplitButton } from '../components/SplitButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface PatientsPageProps {
  patients: Patient[];
}

const PATIENT_FILTERS: ('ALL' | PatientStatus)[] = [
  'ALL',
  'ACTIVE',
  'PENDING_REPORT',
  'VERIFIED',
  'INACTIVE',
];

export const PatientsPage: React.FC<PatientsPageProps> = ({ patients }) => {
  useDocumentTitle('Patients — Meridian Lab');

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PatientStatus>('ALL');

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      const matchStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        (p.referringDoctor || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [patients, query, statusFilter]);

  return (
    <section className="site-section bg-white/55 relative overflow-clip min-h-screen">
      <div className="container pt-25 lg:pt-30 pb-100 lg:pb-140">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Patients' },
          ]}
        />

        <div className="mb-30 flex flex-col md:flex-row md:items-end justify-between gap-16">
          <div>
            <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
              {patients.length} Database Records
            </p>
            <h1 className="h1 text-navy-800 mb-0">Patients</h1>
          </div>
          <div className="flex flex-wrap gap-10">
            <SplitButton label="Register Patient" variant="primary" to="/patients/new" />
            <SplitButton label="Test Catalog" variant="secondary" to="/tests" />
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 mb-20 flex flex-col lg:flex-row lg:items-center justify-between gap-16">
          <div className="relative flex items-center border-b border-navy-800/20 focus-within:border-medical-500 transition-colors flex-grow max-w-[42rem]">
            <Search className="w-[1.6rem] h-[1.6rem] text-navy-800/40 mr-10 flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, MRN, email, or doctor..."
              className="w-full bg-transparent py-8 text-sm text-navy-800 placeholder:text-navy-800/40 outline-none"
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
                {st === 'ALL' ? 'All' : formatEnumLabel(st)}
              </button>
            ))}
          </div>
        </div>

        {/* Patient Ledger Table */}
        <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 overflow-hidden">
          {filteredPatients.length === 0 ? (
            <div className="p-40 text-center">
              <UserPlus className="w-[3rem] h-[3rem] text-navy-800/30 mx-auto mb-12" />
              <p className="text-base font-medium text-navy-800 mb-6">
                {patients.length === 0
                  ? 'No patients in database yet'
                  : 'No matching patients found'}
              </p>
              <p className="text-sm text-navy-800/60 mb-20">
                {patients.length === 0
                  ? 'Register your first patient to persist them directly in MySQL.'
                  : 'Adjust your search query or status filter.'}
              </p>
              {patients.length === 0 && (
                <SplitButton label="Register First Patient" variant="primary" to="/patients/new" />
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-clinical-surface/70 border-b border-navy-800/12 text-xs uppercase text-navy-800/55">
                    <th className="py-12 px-16 font-medium">MRN</th>
                    <th className="py-12 px-16 font-medium">Patient Name</th>
                    <th className="py-12 px-16 font-medium hidden md:table-cell">Contact</th>
                    <th className="py-12 px-16 font-medium hidden lg:table-cell">Registered</th>
                    <th className="py-12 px-16 font-medium">Status</th>
                    <th className="py-12 px-16 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/10">
                  {filteredPatients.map((patient) => {
                    const badgeCls =
                      patient.status === 'VERIFIED'
                        ? 'bg-status-success-bg text-status-success border-status-success-border'
                        : patient.status === 'PENDING_REPORT'
                          ? 'bg-status-warning-bg text-status-warning border-status-warning-border'
                          : patient.status === 'INACTIVE'
                            ? 'bg-navy-800/10 text-navy-800/70 border-navy-800/15'
                            : 'bg-medical-50 text-medical-600 border-medical-200';
                    return (
                      <tr key={patient.id} className="hover:bg-clinical-surface/50 transition-colors">
                        <td className="py-12 px-16 font-medium text-navy-800">{patient.mrn}</td>
                        <td className="py-12 px-16">
                          <Link
                            to={`/patients/${patient.id}`}
                            className="font-medium text-navy-800 hover:text-medical-600 transition-colors block"
                          >
                            {patient.name}
                          </Link>
                          <span className="text-xs text-navy-800/55">
                            {patient.age}Y · {patient.gender}
                            {patient.bloodGroup ? ` · ${patient.bloodGroup}` : ''}
                          </span>
                        </td>
                        <td className="py-12 px-16 text-xs text-navy-800/70 hidden md:table-cell">
                          <div>{patient.phone}</div>
                          <div>{patient.email}</div>
                        </td>
                        <td className="py-12 px-16 text-xs text-navy-800/70 hidden lg:table-cell">
                          {patient.registrationDate}
                        </td>
                        <td className="py-12 px-16">
                          <span className={`px-8 py-3 rounded-xs text-xs border font-medium ${badgeCls}`}>
                            {formatEnumLabel(patient.status)}
                          </span>
                        </td>
                        <td className="py-12 px-16 text-right">
                          <Link
                            to={`/patients/${patient.id}`}
                            className="text-xs font-medium text-medical-600 hover:underline"
                          >
                            Open →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
