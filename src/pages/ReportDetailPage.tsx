import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { LabReport, LabSettings, ReportResult, ResultStatus } from '../types/lab';
import { formatDateTime, formatEnumLabel, labApi } from '../api/labApi';
import { BrandMark } from '../components/BrandMark';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SplitButton } from '../components/SplitButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface ReportDetailPageProps {
  reports: LabReport[];
  settings: LabSettings;
  onRefresh: () => Promise<void>;
}

export const ReportDetailPage: React.FC<ReportDetailPageProps> = ({
  reports,
  settings,
  onRefresh,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const report = reports.find(
    (r) => String(r.id) === id || r.reportCode.toLowerCase() === (id || '').toLowerCase(),
  );

  const [editingResultId, setEditingResultId] = useState<number | null>(null);
  const [testParameter, setTestParameter] = useState('');
  const [measuredValue, setMeasuredValue] = useState('');
  const [unit, setUnit] = useState('');
  const [referenceRange, setReferenceRange] = useState('');
  const [refMin, setRefMin] = useState('');
  const [refMax, setRefMax] = useState('');
  const [resultStatus, setResultStatus] = useState<'' | ResultStatus>('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useDocumentTitle(
    report ? `${report.reportCode} — Meridian Lab` : 'Report Not Found — Meridian Lab',
  );

  if (!report) {
    return (
      <section className="site-section bg-white/55 relative overflow-clip min-h-screen text-navy-800">
        <div className="container pt-25 lg:pt-30 pb-100">
          <Breadcrumbs
            items={[
              { label: 'Overview', to: '/' },
              { label: 'Reports', to: '/reports' },
              { label: 'Not Found' },
            ]}
          />
          <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-30 max-w-[60rem]">
            <h1 className="h2 mb-12">Lab report &ldquo;{id}&rdquo; not found.</h1>
            <SplitButton label="Back to Reports" variant="primary" icon="arrow-left" to="/reports" />
          </div>
        </div>
      </section>
    );
  }

  const resetResultForm = () => {
    setEditingResultId(null);
    setTestParameter('');
    setMeasuredValue('');
    setUnit('');
    setReferenceRange('');
    setRefMin('');
    setRefMax('');
    setResultStatus('');
  };

  const startEditResult = (res: ReportResult) => {
    setEditingResultId(res.id);
    setTestParameter(res.testParameter);
    setMeasuredValue(String(res.measuredValue));
    setUnit(res.unit);
    setReferenceRange(res.referenceRange);
    setRefMin(res.refMin != null ? String(res.refMin) : '');
    setRefMax(res.refMax != null ? String(res.refMax) : '');
    setResultStatus(res.resultStatus);
    setError(null);
  };

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = Number(measuredValue);
    if (!testParameter.trim() || !unit.trim() || !referenceRange.trim() || Number.isNaN(numericVal)) {
      setError('Enter valid parameter name, measured value, unit, and reference range.');
      return;
    }

    const payload = {
      reportId: report.id,
      testParameter: testParameter.trim(),
      measuredValue: numericVal,
      unit: unit.trim(),
      referenceRange: referenceRange.trim(),
      refMin: refMin.trim() ? Number(refMin) : null,
      refMax: refMax.trim() ? Number(refMax) : null,
      resultStatus: resultStatus || undefined,
    };

    try {
      setBusy(true);
      setError(null);
      setStatusMsg(null);
      if (editingResultId != null) {
        await labApi.updateReportResult(editingResultId, payload);
        setStatusMsg('Result parameter updated in database.');
      } else {
        await labApi.createReportResult(payload);
        setStatusMsg('Result parameter added to database.');
      }
      await onRefresh();
      resetResultForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save result parameter');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteResult = async (resId: number) => {
    if (!window.confirm('Delete this result parameter row?')) return;
    try {
      setBusy(true);
      setError(null);
      setStatusMsg(null);
      await labApi.deleteReportResult(resId);
      await onRefresh();
      setStatusMsg('Result parameter deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete result');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    try {
      setBusy(true);
      setError(null);
      setStatusMsg(null);
      await labApi.verifyReport(report.id);
      await onRefresh();
      setStatusMsg('Report verified and updated in database.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify report');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!window.confirm(`Delete lab report ${report.reportCode}?`)) return;
    try {
      setBusy(true);
      setError(null);
      await labApi.deleteReport(report.id);
      await onRefresh();
      navigate('/reports');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete report');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = () => {
    const lines = [
      `${settings.labName || 'Meridian Lab'}${settings.cliaId ? ` (${settings.cliaId})` : ''}`,
      ...(settings.address ? [`Address: ${settings.address}`] : []),
      `================================================================`,
      `DIAGNOSTIC LAB REPORT: ${report.reportCode}`,
      `Panel: ${report.panelName || 'Diagnostic Panel'}`,
      `Patient: ${report.patientName} | ${report.patientMrn}`,
      `Doctor: ${report.doctorName}`,
      `Report Date: ${report.reportDate}`,
      `Verification Status: ${report.verificationStatus}`,
      `================================================================`,
      `PARAMETER                 VALUE      UNIT        REF RANGE        STATUS`,
      ...report.results.map(
        (r) =>
          `${r.testParameter.padEnd(26)}${String(r.measuredValue).padEnd(11)}${r.unit.padEnd(
            12,
          )}${r.referenceRange.padEnd(17)}${r.resultStatus}`,
      ),
      `================================================================`,
      ...(report.clinicalNote ? [`Clinical Note: ${report.clinicalNote}`] : []),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.reportCode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="site-section bg-white/55 relative overflow-clip min-h-screen text-navy-800 print-report-sheet">
      <div className="container pt-25 lg:pt-30 pb-100 lg:pb-140">
        <Breadcrumbs
          className="no-print"
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Reports', to: '/reports' },
            { label: `${report.reportCode} · ${report.patientName}` },
          ]}
        />

        <div className="hidden print:flex items-center justify-between pb-15 mb-15 border-b border-navy-800/30">
          <div>
            <BrandMark size="md" />
            <p className="text-xs mt-4">
              {settings.labName || 'Meridian Lab'}
              {settings.cliaId ? ` · ${settings.cliaId}` : ''}
            </p>
          </div>
          <div className="text-right text-xs">
            <div>{settings.address}</div>
            <div>{settings.email}</div>
          </div>
        </div>

        <div className="mb-25 flex flex-col md:flex-row md:items-end justify-between gap-16">
          <div>
            <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
              {report.reportCode} · {report.reportDate}
            </p>
            <h1 className="h1 text-navy-800 mb-0">
              {report.panelName || 'Diagnostic Report'}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-8 no-print">
            <button
              type="button"
              onClick={handleDeleteReport}
              disabled={busy}
              className="inline-flex items-center gap-x-6 px-14 py-8 rounded-xs border border-status-error-border bg-status-error-bg text-status-error hover:bg-status-error hover:text-white text-xs font-medium transition-colors"
            >
              <Trash2 className="w-[1.4rem] h-[1.4rem]" />
              <span>Delete Report</span>
            </button>
            <SplitButton label="All Reports" variant="secondary" icon="arrow-left" to="/reports" />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-20 p-14 rounded-[0.7rem] bg-status-error-bg border border-status-error-border text-status-error text-sm flex items-center gap-x-8 no-print"
          >
            <AlertCircle className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {statusMsg && (
          <div
            role="status"
            className="mb-20 p-14 rounded-[0.7rem] bg-status-success-bg border border-status-success-border text-status-success text-sm flex items-center gap-x-8 no-print"
          >
            <CheckCircle2 className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 md:p-25 mb-25">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-14 p-15 rounded-[0.7rem] bg-clinical-surface border border-navy-800/10 mb-20 text-sm">
            <div>
              <div className="text-xs uppercase text-navy-800/50 mb-4">Patient</div>
              <Link
                to={`/patients/${report.patientId}`}
                className="font-medium text-medical-600 hover:underline block"
              >
                {report.patientName}
              </Link>
              <div className="text-xs text-navy-800/65">{report.patientMrn}</div>
            </div>
            <div>
              <div className="text-xs uppercase text-navy-800/50 mb-4">Doctor</div>
              <div className="font-medium">{report.doctorName}</div>
              <div className="text-xs text-navy-800/65">{report.doctorSpecialization}</div>
            </div>
            <div>
              <div className="text-xs uppercase text-navy-800/50 mb-4">Dates</div>
              <div>Report: {report.reportDate}</div>
              <div className="text-xs text-navy-800/65">
                Verified: {formatDateTime(report.verifiedAt)}
              </div>
            </div>
            <div>
              <div className="text-xs uppercase text-navy-800/50 mb-4">Verification</div>
              <div className="font-medium">{formatEnumLabel(report.verificationStatus)}</div>
              {report.technicianName && (
                <div className="text-xs text-navy-800/65">Tech: {report.technicianName}</div>
              )}
            </div>
          </div>

          {/* Separate Normalized Report Results Table */}
          <div className="overflow-x-auto border border-navy-800/15 rounded-[0.7rem] mb-20">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-clinical-surface border-b border-navy-800/15 text-xs uppercase text-navy-800/60">
                  <th className="py-12 px-14 font-medium">Test Parameter</th>
                  <th className="py-12 px-14 font-medium">Measured Value</th>
                  <th className="py-12 px-14 font-medium">Reference Range</th>
                  <th className="py-12 px-14 font-medium">Status</th>
                  <th className="py-12 px-14 font-medium text-right no-print">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800/10">
                {report.results.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-20 px-14 text-center text-sm text-navy-800/60">
                      No parameter results recorded yet. Use the form below to add result rows.
                    </td>
                  </tr>
                ) : (
                  report.results.map((res) => {
                    const pillCls =
                      res.resultStatus === 'NORMAL'
                        ? 'bg-status-success-bg text-status-success border-status-success-border'
                        : res.resultStatus === 'CRITICAL'
                          ? 'bg-status-error-bg text-status-error border-status-error-border'
                          : 'bg-status-warning-bg text-status-warning border-status-warning-border';
                    return (
                      <tr key={res.id} className="hover:bg-clinical-surface/40">
                        <td className="py-12 px-14 font-medium">{res.testParameter}</td>
                        <td className="py-12 px-14 font-medium">
                          {res.measuredValue}{' '}
                          <span className="text-xs text-navy-800/60 font-normal">{res.unit}</span>
                        </td>
                        <td className="py-12 px-14 text-navy-800/75">
                          {res.referenceRange} {res.unit}
                        </td>
                        <td className="py-12 px-14">
                          <span className={`px-8 py-3 rounded-xs text-xs uppercase border font-medium ${pillCls}`}>
                            {formatEnumLabel(res.resultStatus)}
                          </span>
                        </td>
                        <td className="py-12 px-14 text-right no-print">
                          <div className="inline-flex gap-x-6">
                            <button
                              type="button"
                              onClick={() => startEditResult(res)}
                              aria-label={`Edit ${res.testParameter}`}
                              className="p-6 rounded-xs bg-navy-800/10 hover:bg-medical-700 hover:text-white"
                            >
                              <Edit3 className="w-[1.3rem] h-[1.3rem]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteResult(res.id)}
                              disabled={busy}
                              aria-label={`Delete ${res.testParameter}`}
                              className="p-6 rounded-xs bg-status-error-bg text-status-error hover:bg-status-error hover:text-white"
                            >
                              <Trash2 className="w-[1.3rem] h-[1.3rem]" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {report.clinicalNote && (
            <p className="text-sm text-navy-800/75 mb-20">
              <span className="font-medium text-navy-800">Clinical Note: </span>
              {report.clinicalNote}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-12 pt-14 border-t border-navy-800/10 no-print">
            <div className="flex flex-wrap gap-10">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-x-6 px-14 py-8 rounded-xs border border-navy-800/20 hover:bg-clinical-surface text-sm font-medium"
              >
                <Printer className="w-[1.5rem] h-[1.5rem]" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-x-6 px-14 py-8 rounded-xs border border-navy-800/20 hover:bg-clinical-surface text-sm font-medium"
              >
                <Download className="w-[1.5rem] h-[1.5rem]" />
                <span>Download TXT</span>
              </button>
            </div>

            {report.verificationStatus !== 'VERIFIED' ? (
              <SplitButton
                label={busy ? 'Verifying...' : 'Verify & Sign Off'}
                variant="primary"
                onClick={handleVerify}
                disabled={busy}
              />
            ) : (
              <span className="inline-flex items-center gap-x-6 text-sm text-status-success font-medium">
                <CheckCircle2 className="w-[1.6rem] h-[1.6rem]" />
                Verified
              </span>
            )}
          </div>
        </div>

        {/* Add / Edit Separate ReportResult Record */}
        <form
          onSubmit={handleSaveResult}
          className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 md:p-25 no-print flex flex-col gap-y-16"
        >
          <div className="flex items-center justify-between">
            <p className="text--dot uppercase text-xs mb-0 flex items-center gap-x-6">
              <Plus className="w-[1.4rem] h-[1.4rem] text-medical-500" />
              {editingResultId != null
                ? 'Edit Report Result Row'
                : 'Add Report Result Row (POST /api/report-results)'}
            </p>
            {editingResultId != null && (
              <button
                type="button"
                onClick={resetResultForm}
                className="text-xs text-navy-800/60 hover:underline"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-14">
            <input
              type="text"
              required
              value={testParameter}
              onChange={(e) => setTestParameter(e.target.value)}
              placeholder="Parameter* (e.g. Hemoglobin)"
              className="lab-underline-input"
            />
            <input
              type="number"
              step="0.0001"
              required
              value={measuredValue}
              onChange={(e) => setMeasuredValue(e.target.value)}
              placeholder="Measured Value*"
              className="lab-underline-input"
            />
            <input
              type="text"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Unit* (e.g. g/dL)"
              className="lab-underline-input"
            />
            <input
              type="text"
              required
              value={referenceRange}
              onChange={(e) => setReferenceRange(e.target.value)}
              placeholder="Ref Range* (e.g. 12.0 - 16.0)"
              className="lab-underline-input"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-14 items-end">
            <input
              type="number"
              step="0.0001"
              value={refMin}
              onChange={(e) => setRefMin(e.target.value)}
              placeholder="Min bound (optional)"
              className="lab-underline-input"
            />
            <input
              type="number"
              step="0.0001"
              value={refMax}
              onChange={(e) => setRefMax(e.target.value)}
              placeholder="Max bound (optional)"
              className="lab-underline-input"
            />
            <select
              value={resultStatus}
              onChange={(e) => setResultStatus(e.target.value as '' | ResultStatus)}
              className="lab-underline-input cursor-pointer"
            >
              <option value="">Auto-compute status</option>
              <option value="NORMAL">Normal</option>
              <option value="LOW">Low</option>
              <option value="HIGH">High</option>
              <option value="BORDERLINE">Borderline</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          <div className="flex justify-end">
            <SplitButton
              type="submit"
              label={
                busy
                  ? 'Saving...'
                  : editingResultId != null
                    ? 'Update Result Row'
                    : 'Add Result Row'
              }
              variant="primary"
              disabled={busy}
            />
          </div>
        </form>
      </div>
    </section>
  );
};
