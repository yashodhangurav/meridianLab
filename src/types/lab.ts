export type PatientStatus = 'Active' | 'Pending Report' | 'Verified';

export interface Patient {
  id: string;
  mrn: string;
  name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  bloodGroup: string;
  phone: string;
  email: string;
  referringDoctor: string;
  lastVisit: string;
  activeTests: number;
  status: PatientStatus;
  notes: string;
}

export type TestCategory =
  | 'Hematology'
  | 'Biochemistry'
  | 'Endocrinology'
  | 'Immunology'
  | 'Microbiology';

export type TestAvailability = 'Available' | 'Stat Ready' | 'Maintenance';

export interface DiagnosticTest {
  id: string;
  code: string;
  name: string;
  category: TestCategory;
  sampleType: string;
  turnaroundTime: string;
  price: string;
  status: TestAvailability;
  methodology: string;
  parametersCount: number;
  description: string;
}

export type ParameterFlag = 'normal' | 'low' | 'high' | 'critical';

export interface ReportParameter {
  id: string;
  name: string;
  value: string;
  numericValue: number;
  unit: string;
  refMin: number;
  refMax: number;
  refRangeLabel: string;
  flag: ParameterFlag;
}

export type ReportStatus = 'verified' | 'pending' | 'critical';

export interface LabReport {
  id: string;
  reportCode: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  patientAgeGender: string;
  panelName: string;
  category: TestCategory;
  doctorName: string;
  technicianName: string;
  collectedAt: string;
  reportedAt: string;
  verifiedAt?: string;
  status: ReportStatus;
  clinicalNote: string;
  parameters: ReportParameter[];
}

export type SampleStage = 'scheduled' | 'collected' | 'processing' | 'verified';

export interface AppointmentSample {
  id: string;
  sampleBarcode: string;
  patientId: string;
  patientName: string;
  testCode: string;
  testName: string;
  scheduledTime: string;
  specimenType: string;
  phlebotomist: string;
  bench: string;
  stage: SampleStage;
  priority: 'Routine' | 'STAT';
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Doctor' | 'Lab Technician';
  specialty: string;
  credential: string;
  status: 'On Duty' | 'In Review' | 'Off Shift';
}

export interface LabActivityItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  type: 'patient' | 'sample' | 'report' | 'alert';
}

export interface LabSettings {
  labName: string;
  cliaId: string;
  address: string;
  email: string;
  directorName: string;
  unitSystem: 'Conventional' | 'SI Units';
  autoFlagAbnormal: boolean;
  requireDualSignOff: boolean;
}
