import React from 'react';
import { Doctor, LabReport, Patient } from '../types/lab';
import { LabReportsCarouselSection } from '../components/LabReportsCarouselSection';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface ReportsPageProps {
  reports: LabReport[];
  patients: Patient[];
  doctors: Doctor[];
  onRefresh: () => Promise<void>;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  reports,
  patients,
  doctors,
  onRefresh,
}) => {
  useDocumentTitle('Lab Reports — Meridian Lab');

  return (
    <LabReportsCarouselSection
      reports={reports}
      patients={patients}
      doctors={doctors}
      onRefresh={onRefresh}
    />
  );
};
