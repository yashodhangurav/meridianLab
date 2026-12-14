import {
  Appointment,
  AppointmentRequest,
  DashboardSummary,
  Doctor,
  DoctorRequest,
  LabReport,
  LabReportRequest,
  LabSettings,
  LabSettingsRequest,
  LabTest,
  LabTestRequest,
  Patient,
  PatientRequest,
  ReportResult,
  ReportResultRequest,
  Sample,
  SampleRequest,
} from '../types/lab';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      ...init,
    });
  } catch {
    throw new ApiError(
      'Unable to reach backend API. Ensure Spring Boot is running on http://localhost:8080.',
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const fieldErrors: Record<string, string> = body?.fieldErrors || {};
    const fieldSummary = Object.entries(fieldErrors)
      .map(([k, v]) => `${k}: ${v}`)
      .join('; ');
    const message =
      fieldSummary || body?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return body as T;
}

export const labApi = {
  health: () => request<{ status: string; service: string; timestamp: string }>('/health'),

  dashboardSummary: () => request<DashboardSummary>('/dashboard/summary'),

  // Patients
  listPatients: () => request<Patient[]>('/patients'),
  getPatient: (id: number) => request<Patient>(`/patients/${id}`),
  createPatient: (payload: PatientRequest) =>
    request<Patient>('/patients', { method: 'POST', body: JSON.stringify(payload) }),
  updatePatient: (id: number, payload: PatientRequest) =>
    request<Patient>(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePatient: (id: number) =>
    request<void>(`/patients/${id}`, { method: 'DELETE' }),

  // Doctors
  listDoctors: () => request<Doctor[]>('/doctors'),
  createDoctor: (payload: DoctorRequest) =>
    request<Doctor>('/doctors', { method: 'POST', body: JSON.stringify(payload) }),
  updateDoctor: (id: number, payload: DoctorRequest) =>
    request<Doctor>(`/doctors/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDoctor: (id: number) =>
    request<void>(`/doctors/${id}`, { method: 'DELETE' }),

  // Lab Tests
  listLabTests: () => request<LabTest[]>('/lab-tests'),
  createLabTest: (payload: LabTestRequest) =>
    request<LabTest>('/lab-tests', { method: 'POST', body: JSON.stringify(payload) }),
  updateLabTest: (id: number, payload: LabTestRequest) =>
    request<LabTest>(`/lab-tests/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteLabTest: (id: number) =>
    request<void>(`/lab-tests/${id}`, { method: 'DELETE' }),

  // Appointments
  listAppointments: () => request<Appointment[]>('/appointments'),
  createAppointment: (payload: AppointmentRequest) =>
    request<Appointment>('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  updateAppointment: (id: number, payload: AppointmentRequest) =>
    request<Appointment>(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAppointment: (id: number) =>
    request<void>(`/appointments/${id}`, { method: 'DELETE' }),

  // Samples
  listSamples: () => request<Sample[]>('/samples'),
  createSample: (payload: SampleRequest) =>
    request<Sample>('/samples', { method: 'POST', body: JSON.stringify(payload) }),
  updateSample: (id: number, payload: SampleRequest) =>
    request<Sample>(`/samples/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSample: (id: number) =>
    request<void>(`/samples/${id}`, { method: 'DELETE' }),

  // Lab Reports
  listReports: () => request<LabReport[]>('/reports'),
  getReport: (id: number) => request<LabReport>(`/reports/${id}`),
  createReport: (payload: LabReportRequest) =>
    request<LabReport>('/reports', { method: 'POST', body: JSON.stringify(payload) }),
  updateReport: (id: number, payload: LabReportRequest) =>
    request<LabReport>(`/reports/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  verifyReport: (id: number) =>
    request<LabReport>(`/reports/${id}/verify`, { method: 'PATCH' }),
  deleteReport: (id: number) =>
    request<void>(`/reports/${id}`, { method: 'DELETE' }),

  // Report Results
  listReportResults: (reportId?: number) =>
    request<ReportResult[]>(
      reportId ? `/report-results?reportId=${reportId}` : '/report-results',
    ),
  createReportResult: (payload: ReportResultRequest) =>
    request<ReportResult>('/report-results', { method: 'POST', body: JSON.stringify(payload) }),
  updateReportResult: (id: number, payload: ReportResultRequest) =>
    request<ReportResult>(`/report-results/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteReportResult: (id: number) =>
    request<void>(`/report-results/${id}`, { method: 'DELETE' }),

  // Settings
  getSettings: () => request<LabSettings>('/settings'),
  updateSettings: (payload: LabSettingsRequest) =>
    request<LabSettings>('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};

export function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return iso.replace('T', ' ').slice(0, 16);
}
