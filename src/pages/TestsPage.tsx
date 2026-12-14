import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { LabTest, TEST_CATEGORIES, TestCategory } from '../types/lab';
import { formatEnumLabel, labApi } from '../api/labApi';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SplitButton } from '../components/SplitButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

interface TestsPageProps {
  tests: LabTest[];
  onRefresh: () => Promise<void>;
}

export const TestsPage: React.FC<TestsPageProps> = ({ tests, onRefresh }) => {
  useDocumentTitle('Lab Tests — Meridian Lab');

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | TestCategory>('ALL');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TestCategory>('HEMATOLOGY');
  const [price, setPrice] = useState('');
  const [normalReferenceInfo, setNormalReferenceInfo] = useState('');
  const [sampleType, setSampleType] = useState('');
  const [turnaroundTime, setTurnaroundTime] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const filteredTests = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tests.filter((t) => {
      const matchCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
      const matchQuery =
        !q ||
        t.code.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        (t.sampleType || '').toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [tests, categoryFilter, query]);

  const resetForm = () => {
    setEditingId(null);
    setCode('');
    setName('');
    setCategory('HEMATOLOGY');
    setPrice('');
    setNormalReferenceInfo('');
    setSampleType('');
    setTurnaroundTime('');
    setDescription('');
    setActive(true);
    setFormOpen(false);
  };

  const openEdit = (t: LabTest) => {
    setEditingId(t.id);
    setCode(t.code);
    setName(t.name);
    setCategory(t.category);
    setPrice(String(t.price));
    setNormalReferenceInfo(t.normalReferenceInfo);
    setSampleType(t.sampleType || '');
    setTurnaroundTime(t.turnaroundTime || '');
    setDescription(t.description || '');
    setActive(t.active);
    setFormOpen(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || !normalReferenceInfo.trim() || Number.isNaN(numericPrice) || numericPrice < 0) {
      setError('Enter a valid test name, non-negative price, and normal reference information.');
      return;
    }

    try {
      setBusy(true);
      setError(null);
      setStatusMsg(null);
      const payload = {
        code: code.trim() || undefined,
        name: name.trim(),
        category,
        price: numericPrice,
        normalReferenceInfo: normalReferenceInfo.trim(),
        sampleType: sampleType.trim() || undefined,
        turnaroundTime: turnaroundTime.trim() || undefined,
        description: description.trim() || undefined,
        active,
      };
      if (editingId != null) {
        await labApi.updateLabTest(editingId, payload);
        setStatusMsg('Lab test updated in database.');
      } else {
        await labApi.createLabTest(payload);
        setStatusMsg('Lab test added to database.');
      }
      await onRefresh();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save lab test');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (t: LabTest) => {
    if (!window.confirm(`Delete lab test ${t.name} (${t.code})?`)) return;
    try {
      setBusy(true);
      setError(null);
      setStatusMsg(null);
      await labApi.deleteLabTest(t.id);
      await onRefresh();
      setStatusMsg(`Deleted ${t.code}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete lab test');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="site-section bg-white/55 relative overflow-clip min-h-screen">
      <div className="container pt-25 lg:pt-30 pb-100 lg:pb-140">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Lab Tests' },
          ]}
        />

        <div className="mb-30 flex flex-col md:flex-row md:items-end justify-between gap-16">
          <div>
            <p className="text--dot uppercase text-xs text-navy-800/60 mb-8">
              {tests.length} Database Records
            </p>
            <h1 className="h1 text-navy-800 mb-0">Lab Tests</h1>
          </div>
          <div className="flex flex-wrap gap-10">
            <button
              type="button"
              onClick={() => {
                if (formOpen && editingId === null) resetForm();
                else {
                  resetForm();
                  setFormOpen(true);
                }
              }}
              className="inline-flex items-center gap-x-8 px-16 py-10 rounded-xs bg-medical-700 text-white hover:bg-medical-500 text-sm font-medium transition-colors"
            >
              <Plus className="w-[1.5rem] h-[1.5rem]" />
              <span>{formOpen && editingId === null ? 'Close Form' : 'Add Lab Test'}</span>
            </button>
            <SplitButton label="Schedule" variant="secondary" to="/schedule" />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-20 p-14 rounded-[0.7rem] bg-status-error-bg border border-status-error-border text-status-error text-sm flex items-center gap-x-8"
          >
            <AlertCircle className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {statusMsg && (
          <div
            role="status"
            className="mb-20 p-14 rounded-[0.7rem] bg-status-success-bg border border-status-success-border text-status-success text-sm flex items-center gap-x-8"
          >
            <CheckCircle2 className="w-[1.6rem] h-[1.6rem] flex-shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-20 md:p-25 mb-25 flex flex-col gap-y-16"
          >
            <p className="text--dot uppercase text-xs mb-0">
              {editingId != null ? 'Edit Lab Test' : 'Add New Lab Test'}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-16">
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Test Name*</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Complete Blood Count"
                  className="lab-underline-input"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Code</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Auto-generated if blank"
                  className="lab-underline-input"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Category*</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TestCategory)}
                  className="lab-underline-input cursor-pointer"
                >
                  {TEST_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {formatEnumLabel(c)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Price*</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="lab-underline-input"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-16">
              <div className="sm:col-span-2">
                <label className="text-xs uppercase text-navy-800/60 block mb-4">
                  Normal Reference Information*
                </label>
                <input
                  type="text"
                  required
                  value={normalReferenceInfo}
                  onChange={(e) => setNormalReferenceInfo(e.target.value)}
                  placeholder="e.g., WBC 4.0-11.0 x10^9/L; Hb 12.0-17.5 g/dL"
                  className="lab-underline-input"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Sample Type</label>
                <input
                  type="text"
                  value={sampleType}
                  onChange={(e) => setSampleType(e.target.value)}
                  placeholder="Whole Blood / Serum"
                  className="lab-underline-input"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-16 items-end">
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">
                  Turnaround Time
                </label>
                <input
                  type="text"
                  value={turnaroundTime}
                  onChange={(e) => setTurnaroundTime(e.target.value)}
                  placeholder="24 hours"
                  className="lab-underline-input"
                />
              </div>
              <div>
                <label className="text-xs uppercase text-navy-800/60 block mb-4">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  className="lab-underline-input"
                />
              </div>
              <label className="flex items-center cursor-pointer pb-8">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="lab-checkbox"
                />
                <span className="text-sm">Active in catalog</span>
              </label>
            </div>

            <div className="flex justify-end gap-10 pt-10 border-t border-navy-800/10">
              <button
                type="button"
                onClick={resetForm}
                className="px-14 py-8 rounded-xs bg-navy-800/10 text-xs font-medium hover:bg-navy-800/20"
              >
                Cancel
              </button>
              <SplitButton
                type="submit"
                label={busy ? 'Saving...' : editingId != null ? 'Update Test' : 'Save Test'}
                variant="primary"
                disabled={busy}
              />
            </div>
          </form>
        )}

        {/* Search & Filter Toolbar */}
        <div className="mb-20 flex flex-col lg:flex-row lg:items-center justify-between gap-16 bg-white/95 p-20 rounded-[1rem] border border-navy-800/12">
          <div className="flex flex-wrap gap-6">
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={`px-12 py-6 rounded-xs text-xs font-medium transition-colors ${
                categoryFilter === 'ALL'
                  ? 'bg-teal-600 text-white'
                  : 'bg-navy-800/10 text-navy-800 hover:bg-navy-800/20'
              }`}
            >
              All
            </button>
            {TEST_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-12 py-6 rounded-xs text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-teal-600 text-white'
                    : 'bg-navy-800/10 text-navy-800 hover:bg-navy-800/20'
                }`}
              >
                {formatEnumLabel(cat)}
              </button>
            ))}
          </div>

          <div className="relative flex items-center border-b border-navy-800/20 focus-within:border-medical-500 transition-colors w-full lg:w-[28rem]">
            <Search className="w-[1.6rem] h-[1.6rem] text-navy-800/40 mr-8 flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code, name, or tube..."
              className="w-full bg-transparent py-8 text-sm text-navy-800 placeholder:text-navy-800/40 outline-none"
            />
          </div>
        </div>

        {filteredTests.length === 0 ? (
          <div className="bg-white/95 rounded-[1rem] border border-navy-800/12 p-40 text-center">
            <p className="font-medium text-navy-800 mb-6">
              {tests.length === 0 ? 'No lab tests configured yet' : 'No matching tests found'}
            </p>
            <p className="text-sm text-navy-800/60 mb-0">
              Click &ldquo;Add Lab Test&rdquo; above to insert tests into MySQL.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-16">
            {filteredTests.map((tst) => (
              <div
                key={tst.id}
                className="p-20 rounded-[1rem] border border-navy-800/12 bg-white/95 flex flex-col justify-between gap-y-14"
              >
                <div>
                  <div className="flex items-center justify-between gap-x-8 mb-10">
                    <span className="text-xs font-medium text-navy-800/60">
                      {tst.code} · {formatEnumLabel(tst.category)}
                    </span>
                    <span
                      className={`px-8 py-2 rounded-xs text-[1.1rem] border font-medium ${
                        tst.active
                          ? 'bg-status-success-bg text-status-success border-status-success-border'
                          : 'bg-navy-800/10 text-navy-800/60 border-navy-800/15'
                      }`}
                    >
                      {tst.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <h2 className="h3 text-navy-800 mb-8 font-medium">{tst.name}</h2>
                  {tst.description && (
                    <p className="text-sm text-navy-800/65 mb-8">{tst.description}</p>
                  )}
                  <p className="text-xs text-navy-800/70 mb-0">
                    <span className="font-medium">Ref:</span> {tst.normalReferenceInfo}
                  </p>
                </div>

                <div className="pt-12 border-t border-navy-800/10 flex items-center justify-between gap-x-10 text-xs">
                  <div>
                    <span className="font-medium text-navy-800">
                      ${Number(tst.price).toFixed(2)}
                    </span>
                    {tst.sampleType && (
                      <span className="text-navy-800/55"> · {tst.sampleType}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-x-6">
                    <button
                      type="button"
                      onClick={() => openEdit(tst)}
                      aria-label={`Edit ${tst.name}`}
                      className="p-6 rounded-xs bg-navy-800/10 hover:bg-medical-700 hover:text-white transition-colors"
                    >
                      <Edit3 className="w-[1.3rem] h-[1.3rem]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tst)}
                      disabled={busy}
                      aria-label={`Delete ${tst.name}`}
                      className="p-6 rounded-xs bg-status-error-bg text-status-error hover:bg-status-error hover:text-white transition-colors"
                    >
                      <Trash2 className="w-[1.3rem] h-[1.3rem]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
