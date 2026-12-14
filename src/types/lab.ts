export type PatientStatus = 'ACTIVE' | 'PENDING_REPORT' | 'VERIFIED' | 'INACTIVE';

export interface Patient {
  id: number;
  mrn: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  address: string;
  registrationDate: string;
  bloodGroup: string | null;
  referringDoctor: string | null;
  lastVisit: string | null;
  activeTests: number;
  status: PatientStatus;
  notes: string | null;
}

export interface PatientRequest {
  mrn?: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  address: string;
  registrationDate?: string;
  bloodGroup?: string;
  referringDoctor?: string;
  status?: PatientStatus;
  notes?: string;
}

export interface Doctor {
  id: number;
  licenseNumber: string | null;
  name: string;
  specialization: string;
  department: string | null;
  phone: string;
  email: string;
  qualification: string | null;
  active: boolean;
  joinedDate: string;
}

export interface DoctorRequest {
  licenseNumber?: string;
  name: string;
  specialization: string;
  department?: string;
  phone: string;
  email: string;
  qualification?: string;
  active?: boolean;
  joinedDate?: string;
}

export type TestCategory =
  | 'HEMATOLOGY'
  | 'BIOCHEMISTRY'
  | 'ENDOCRINOLOGY'
  | 'IMMUNOLOGY'
  | 'MICROBIOLOGY'
  | 'PATHOLOGY'
  | 'URINALYSIS';

export const TEST_CATEGORIES: TestCategory[] = [
  'HEMATOLOGY',
  'BIOCHEMISTRY',
  'ENDOCRINOLOGY',
  'IMMUNOLOGY',
  'MICROBIOLOGY',
  'PATHOLOGY',
  'URINALYSIS',
];

export interface LabTest {
  id: number;
  code: string;
  name: string;
  category: TestCategory;
  description: string | null;
  price: number;
  normalReferenceInfo: string;
  sampleType: string | null;
  turnaroundTime: string | null;
  active: boolean;
}

export interface LabTestRequest {
  code?: string;
  name: string;
  category: TestCategory;
  description?: string;
  price: number;
  normalReferenceInfo: string;
  sampleType?: string;
  turnaroundTime?: string;
  active?: boolean;
}

export type AppointmentStatus =
  | 'SCHEDULED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface Appointment {
  id: number;
  appointmentCode: string;
  patientId: number;
  patientName: string;
  patientMrn: string;
  doctorId: number;
  doctorName: string;
  doctorSpecialization: string;
  appointmentDate: string;
  status: AppointmentStatus;
  reason: string | null;
}

export interface AppointmentRequest {
  appointmentCode?: string;
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  status?: AppointmentStatus;
  reason?: string;
}

export type SampleStatus =
  | 'SCHEDULED'
  | 'COLLECTED'
  | 'IN_PROCESSING'
  | 'ANALYZED'
  | 'VERIFIED'
  | 'REJECTED';

export interface Sample {
  id: number;
  sampleBarcode: string;
  patientId: number;
  patientName: string;
  patientMrn: string;
  testId: number;
  testCode: string;
  testName: string;
  collectionDate: string;
  sampleType: string;
  status: SampleStatus;
  collectedBy: string | null;
  priority: string | null;
  notes: string | null;
}

export interface SampleRequest {
  sampleBarcode?: string;
  patientId: number;
  testId: number;
  collectionDate?: string;
  sampleType: string;
  status?: SampleStatus;
  collectedBy?: string;
  priority?: string;
  notes?: string;
}

export type ResultStatus = 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL' | 'BORDERLINE';

export interface ReportResult {
  id: number;
  reportId: number;
  reportCode: string;
  testParameter: string;
  measuredValue: number;
  unit: string;
  referenceRange: string;
  refMin: number | null;
  refMax: number | null;
  resultStatus: ResultStatus;
}

export interface ReportResultRequest {
  reportId: number;
  testParameter: string;
  measuredValue: number;
  unit: string;
  referenceRange: string;
  refMin?: number | null;
  refMax?: number | null;
  resultStatus?: ResultStatus;
}

export type ReportStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'VERIFIED'
  | 'CRITICAL'
  | 'REJECTED';

export interface LabReport {
  id: number;
  reportCode: string;
  patientId: number;
  patientName: string;
  patientMrn: string;
  doctorId: number;
  doctorName: string;
  doctorSpecialization: string;
  reportDate: string;
  verificationStatus: ReportStatus;
  panelName: string | null;
  technicianName: string | null;
  verifiedAt: string | null;
  clinicalNote: string | null;
  results: ReportResult[];
}

export interface LabReportRequest {
  reportCode?: string;
  patientId: number;
  doctorId: number;
  reportDate?: string;
  verificationStatus?: ReportStatus;
  panelName?: string;
  technicianName?: string;
  clinicalNote?: string;
}

export interface DashboardSummary {
  totalPatients: number;
  totalDoctors: number;
  totalLabTests: number;
  totalAppointments: number;
  totalSamples: number;
  activeSamples: number;
  totalReports: number;
  pendingReports: number;
  verifiedReports: number;
  criticalReports: number;
}

export interface LabSettings {
  id: number | null;
  labName: string;
  cliaId: string;
  address: string;
  email: string;
  directorName: string;
  unitSystem: string;
  autoFlagAbnormal: boolean;
  requireDualSignOff: boolean;
}

export interface LabSettingsRequest {
  labName: string;
  cliaId: string;
  address: string;
  email: string;
  directorName: string;
  unitSystem: string;
  autoFlagAbnormal: boolean;
  requireDualSignOff: boolean;
}

export const EMPTY_SETTINGS: LabSettings = {
  id: null,
  labName: 'Meridian Lab',
  cliaId: '',
  address: '',
  email: '',
  directorName: '',
  unitSystem: 'Conventional',
  autoFlagAbnormal: true,
  requireDualSignOff: true,
};
