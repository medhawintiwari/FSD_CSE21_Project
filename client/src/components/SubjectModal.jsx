import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export function SubjectModal({ open, initialSubject = null, defaultReq = 75, onClose, onSave }) {
  const isEdit = Boolean(initialSubject);
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [requiredPercentage, setRequiredPercentage] = useState(defaultReq);
  const [initialAttended, setInitialAttended] = useState(0);
  const [initialMissed, setInitialMissed] = useState(0);
  const [initialCancelled, setInitialCancelled] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialSubject) {
      setSubjectName(initialSubject.subjectName || '');
      setSubjectCode(initialSubject.subjectCode || '');
      setRequiredPercentage(initialSubject.requiredPercentage ?? 75);
      setInitialAttended(0);
      setInitialMissed(0);
      setInitialCancelled(0);
    } else {
      setSubjectName('');
      setSubjectCode('');
      setRequiredPercentage(defaultReq || 75);
      setInitialAttended(0);
      setInitialMissed(0);
      setInitialCancelled(0);
    }
  }, [open, initialSubject, defaultReq]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!subjectName.trim() || !subjectCode.trim()) {
      setError('Subject name and code are required.');
      return;
    }
    const reqNum = Number(requiredPercentage);
    if (Number.isNaN(reqNum) || reqNum < 1 || reqNum > 100) {
      setError('Required percentage must be between 1 and 100.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = isEdit
        ? {
            subjectName: subjectName.trim(),
            subjectCode: subjectCode.trim().toUpperCase(),
            requiredPercentage: reqNum,
          }
        : {
            subjectName: subjectName.trim(),
            subjectCode: subjectCode.trim().toUpperCase(),
            requiredPercentage: reqNum,
            initialAttended: Number(initialAttended) || 0,
            initialMissed: Number(initialMissed) || 0,
            initialCancelled: Number(initialCancelled) || 0,
          };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save subject.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[14px] bg-[#161616] border border-[#2A2A2A] p-6 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold text-[#F5F5F5]">
              {isEdit ? 'Edit Subject' : 'Add New Subject'}
            </h2>
            <p className="text-xs text-[#929292] mt-0.5">
              {isEdit
                ? 'Update subject details or custom attendance target.'
                : 'Track attendance and calculate safe bunk limits automatically.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[8px] text-[#5F5F5F] hover:text-[#F5F5F5] hover:bg-[#222222] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-[10px] border border-[#E47777]/30 bg-[#E47777]/10 px-3.5 py-2.5 text-xs text-[#E47777]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#929292] mb-1.5">Subject Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Data Structures & Algorithms"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              maxLength={100}
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#929292] mb-1.5">Subject Code</label>
              <input
                type="text"
                className="input-field uppercase"
                placeholder="e.g. CS201"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                maxLength={24}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#929292] mb-1.5">
                Minimum Required (%)
              </label>
              <input
                type="number"
                min="1"
                max="100"
                className="input-field tabular"
                value={requiredPercentage}
                onChange={(e) => setRequiredPercentage(e.target.value)}
                required
              />
            </div>
          </div>

          {!isEdit && (
            <div className="pt-2 border-t border-[#222222]">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#5F5F5F] mb-3">
                Optional: Existing Semester Counts
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-[#929292] mb-1">Attended</label>
                  <input
                    type="number"
                    min="0"
                    max="500"
                    className="input-field tabular"
                    value={initialAttended}
                    onChange={(e) => setInitialAttended(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#929292] mb-1">Missed</label>
                  <input
                    type="number"
                    min="0"
                    max="500"
                    className="input-field tabular"
                    value={initialMissed}
                    onChange={(e) => setInitialMissed(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#929292] mb-1">Cancelled</label>
                  <input
                    type="number"
                    min="0"
                    max="500"
                    className="input-field tabular"
                    value={initialCancelled}
                    onChange={(e) => setInitialCancelled(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="pt-3 flex items-center justify-end gap-2.5">
            <button type="button" onClick={onClose} className="btn-ghost" disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
