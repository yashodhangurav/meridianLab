export const CLINICAL_FAQS = [
  {
    question: 'How does Meridian verify abnormal and critical lab results?',
    answer:
      'Every report result parameter is checked against its reference interval. Values outside numeric bounds are automatically flagged as Low, High, or Critical by the backend service and routed for pathologist review and sign-off.',
  },
  {
    question: 'How are specimen samples tracked from intake to final report?',
    answer:
      'Each sample record receives a unique SMP barcode linked directly to a Patient and a LabTest in MySQL via foreign keys. Technicians update custody status from Scheduled through Collected, In Processing, Analyzed, and Verified.',
  },
  {
    question: 'Can laboratory clinicians print and export diagnostic reports?',
    answer:
      'Yes. Opening any report detail page (/reports/:id) renders parameter-by-parameter reference tables, range indicators, verification status, print formatting (@media print), and downloadable plain-text report summaries.',
  },
  {
    question: 'How does the database protect referenced clinical records?',
    answer:
      'Foreign key constraints and backend service guards prevent accidental deletion (HTTP 409 Conflict) of any Patient referenced by appointments, samples, or reports; any Doctor referenced by appointments or reports; any LabTest referenced by samples; or any LabReport that still contains ReportResult rows.',
  },
  {
    question: 'How can laboratory settings and doctors be configured?',
    answer:
      'Open Laboratory Settings (/settings) to save your facility name, CLIA accreditation ID, reporting unit convention, and flagging rules to MySQL, and to add, update, or remove Doctors.',
  },
];
