import React from 'react';
import { Appointment, DashboardSummary, LabReport, Patient, Sample } from '../types/lab';
import { DashboardOperationsSection } from '../components/DashboardOperationsSection';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface DashboardPageProps {
  summary: DashboardSummary;
  patients: Patient[];
  reports: LabReport[];
  appointments: Appointment[];
  samples: Sample[];
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  summary,
  patients,
  reports,
  appointments,
  samples,
}) => {
  useDocumentTitle('Dashboard — Meridian Lab');

  return (
    <DashboardOperationsSection
      summary={summary}
      patients={patients}
      reports={reports}
      appointments={appointments}
      samples={samples}
    />
  );
};
