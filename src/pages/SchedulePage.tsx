import React from 'react';
import { Appointment, Doctor, LabTest, Patient, Sample } from '../types/lab';
import { AppointmentsAndSettingsSection } from '../components/AppointmentsAndSettingsSection';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface SchedulePageProps {
  patients: Patient[];
  doctors: Doctor[];
  tests: LabTest[];
  appointments: Appointment[];
  samples: Sample[];
  onRefresh: () => Promise<void>;
}

export const SchedulePage: React.FC<SchedulePageProps> = ({
  patients,
  doctors,
  tests,
  appointments,
  samples,
  onRefresh,
}) => {
  useDocumentTitle('Schedule & Samples — Meridian Lab');

  return (
    <AppointmentsAndSettingsSection
      patients={patients}
      doctors={doctors}
      tests={tests}
      appointments={appointments}
      samples={samples}
      onRefresh={onRefresh}
    />
  );
};
