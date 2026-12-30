import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  Trash2,
  Check,
  X,
  Ban,
  Undo2,
  Calendar,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { api, formatDate, statusMeta } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { CircularProgress } from '../components/CircularProgress.jsx';
import { SubjectModal } from '../components/SubjectModal.jsx';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { SubjectDetailSkeleton } from '../components/Skeletons.jsx';

export default function SubjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);
  const [removingRecordId, setRemovingRecordId] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logNote, setLogNote] = useState('');

  const loadSubject = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getSubject(id);
      setSubject(res.subject);
    } catch (err) {
      toast.error(err.message || 'Subject not found.');
      navigate('/subjects', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadSubject();
  }, [loadSubject]);

  const handleLog = async (status) => {
    setLogging(true);
    try {
      const res = await api.logAttendance(id, {
        status,
        date: logDate ? `${logDate}T12:00:00.000Z` : undefined,
        note: logNote.trim(),
      });
      setSubject(res.subject);
      setLogNote('');
      toast.success(
        status === 'attended'
          ? 'Added +1 Attended'
          : status === 'missed'
          ? 'Added +1 Missed'
          : 'Marked class Cancelled'
      );
    } catch (err) {
      toast.error(err.message || 'Failed to log attendance.');
    } finally {
      setLogging(false);
    }
  };

  const handleUndo = async (recordId) => {
    setRemovingRecordId(recordId);
    try {
      const res = await api.deleteAttendance(id, recordId);
      setSubject(res.subject);
      toast.info('Attendance entry undone.');
    } catch (err) {
      toast.error(err.message || 'Could not undo entry.');
    } finally {
      setRemovingRecordId(null);
    }
  };

  const handleEdit = async (payload) => {
    const res = await api.updateSubject(id, payload);
    setSubject(res.subject);
    toast.success('Subject updated.');
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.deleteSubject(id);
      toast.success('Subject deleted.');
      navigate('/subjects', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Failed to delete subject.');
      setDeleting(false);
    }
  };

  if (loading || !subject) return <SubjectDetailSkeleton />;

  const meta = statusMeta(subject.status);
  const records = subject.attendanceRecords || [];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top breadcrumb */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs text-[#929292] hover:text-[#F5F5F5] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Overview
      </Link>

      {/* Header */}
      <div className="surface-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <CircularProgress
            percentage={subject.percentage}
            hasData={subject.hasData}
            status={subject.status}
            size={108}
            strokeWidth={8}
            label="Current"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium tracking-[0.12em] uppercase text-[#929292]">
                {subject.subjectCode}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${meta.bg} ${meta.text} ${meta.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
              </span>
            </div>
            <h1 className="mt-1 text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F5F5]">
              {subject.subjectName}
            </h1>
            <p className="mt-1 text-xs text-[#929292] tabular">
              Target requirement: {subject.requiredPercentage}% · {subject.attended} attended ·{' '}
              {subject.missed} missed · {subject.cancelled} cancelled
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setEditOpen(true)} className="btn-ghost">
            <Edit3 className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#E47777]/30 bg-[#E47777]/5 text-[#E47777] text-sm font-medium px-3.5 py-2 hover:bg-[#E47777]/15 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Calculator Readout Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-[#929292]">
            <span>Safe Bunks Available</span>
            <ShieldCheck className="w-4 h-4 text-[#C5A46D]" />
          </div>
          <p className="mt-3 text-3xl font-semibold tabular text-[#F5F5F5]">
            {subject.safeBunks}
          </p>
          <p className="mt-1.5 text-xs text-[#929292] leading-relaxed">
            {subject.hasData
              ? subject.safeBunks > 0
                ? `You can miss ${subject.safeBunks} consecutive class${
                    subject.safeBunks === 1 ? '' : 'es'
                  } and stay ≥ ${subject.requiredPercentage}%.`
                : 'No safe buffer left right now.'
              : 'Log your first class to compute buffer.'}
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-[#929292]">
            <span>Classes Needed for {subject.requiredPercentage}%</span>
            <AlertTriangle
              className={`w-4 h-4 ${
                subject.isBelowRequired ? 'text-[#E47777]' : 'text-[#70C99A]'
              }`}
            />
          </div>
          <p
            className={`mt-3 text-3xl font-semibold tabular ${
              subject.isBelowRequired ? 'text-[#E47777]' : 'text-[#70C99A]'
            }`}
          >
            {subject.unreachable ? '∞' : subject.classesRequired}
          </p>
          <p className="mt-1.5 text-xs text-[#929292] leading-relaxed">
            {!subject.hasData
              ? 'No classes conducted yet.'
              : subject.unreachable
              ? '100% cannot be reached once a class is missed.'
              : subject.isBelowRequired
              ? `Attend the next ${subject.classesRequired} consecutive class${
                  subject.classesRequired === 1 ? '' : 'es'
                } to reach ${subject.requiredPercentage}%.`
              : `Already meeting your ${subject.requiredPercentage}% requirement.`}
          </p>
        </div>

        <div className="surface-card p-5">
          <div className="text-xs text-[#929292]">Conducted Breakdown</div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-[10px] bg-[#111111] border border-[#222222] p-2.5 text-center">
              <p className="text-lg font-semibold tabular text-[#70C99A]">{subject.attended}</p>
              <p className="text-[10px] text-[#5F5F5F] uppercase tracking-wider mt-0.5">Present</p>
            </div>
            <div className="rounded-[10px] bg-[#111111] border border-[#222222] p-2.5 text-center">
              <p className="text-lg font-semibold tabular text-[#E47777]">{subject.missed}</p>
              <p className="text-[10px] text-[#5F5F5F] uppercase tracking-wider mt-0.5">Missed</p>
            </div>
            <div className="rounded-[10px] bg-[#111111] border border-[#222222] p-2.5 text-center">
              <p className="text-lg font-semibold tabular text-[#929292]">{subject.cancelled}</p>
              <p className="text-[10px] text-[#5F5F5F] uppercase tracking-wider mt-0.5">Cancel</p>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-[#5F5F5F]">
            Cancelled classes are excluded from conducted ({subject.conducted}).
          </p>
        </div>
      </div>

      {/* Attendance Logging Panel */}
      <div className="surface-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-[#F5F5F5]">Log Attendance</h2>
            <p className="text-xs text-[#929292] mt-0.5">
              Every action instantly recalculates your stats across the entire app.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-[#5F5F5F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="input-field pl-8 py-2 text-xs w-auto"
              />
            </div>
          </div>
        </div>

        <input
          type="text"
          className="input-field mb-4"
          placeholder="Optional note (e.g. Lab session, Guest lecture)..."
          value={logNote}
          onChange={(e) => setLogNote(e.target.value)}
          maxLength={160}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            disabled={logging}
            onClick={() => handleLog('attended')}
            className="flex items-center justify-center gap-2 rounded-[10px] border border-[#70C99A]/35 bg-[#70C99A]/10 py-3 text-sm font-medium text-[#70C99A] hover:bg-[#70C99A]/20 transition-all active:scale-[0.99] disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            + Attended
          </button>
          <button
            disabled={logging}
            onClick={() => handleLog('missed')}
            className="flex items-center justify-center gap-2 rounded-[10px] border border-[#E47777]/35 bg-[#E47777]/10 py-3 text-sm font-medium text-[#E47777] hover:bg-[#E47777]/20 transition-all active:scale-[0.99] disabled:opacity-50"
          >
            <X className="w-4 h-4" />
            + Missed
          </button>
          <button
            disabled={logging}
            onClick={() => handleLog('cancelled')}
            className="flex items-center justify-center gap-2 rounded-[10px] border border-[#2E2E2E] bg-[#1C1C1C] py-3 text-sm font-medium text-[#C0C0C0] hover:bg-[#262626] transition-all active:scale-[0.99] disabled:opacity-50"
          >
            <Ban className="w-4 h-4" />
            Cancelled
          </button>
        </div>
      </div>

      {/* History */}
      <div className="surface-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#222222] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#F5F5F5]">Attendance History</h2>
            <p className="text-xs text-[#929292] mt-0.5 tabular">
              {records.length} recorded entr{records.length === 1 ? 'y' : 'ies'}
            </p>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5F5F5F]">
            No attendance entries logged yet. Use the buttons above to record your first class.
          </div>
        ) : (
          <ul className="divide-y divide-[#1F1F1F] max-h-[420px] overflow-y-auto">
            {records.map((rec) => {
              const badge =
                rec.status === 'attended'
                  ? { label: 'Attended', cls: 'text-[#70C99A] bg-[#70C99A]/10 border-[#70C99A]/25' }
                  : rec.status === 'missed'
                  ? { label: 'Missed', cls: 'text-[#E47777] bg-[#E47777]/10 border-[#E47777]/25' }
                  : { label: 'Cancelled', cls: 'text-[#929292] bg-[#262626]/60 border-[#333333]' };
              return (
                <li
                  key={rec._id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#191919] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border shrink-0 ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-[#F5F5F5] tabular">{formatDate(rec.date)}</p>
                      {rec.note && (
                        <p className="text-xs text-[#5F5F5F] truncate">{rec.note}</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleUndo(rec._id)}
                    disabled={removingRecordId === rec._id}
                    className="inline-flex items-center gap-1.5 text-xs text-[#929292] hover:text-[#E47777] px-2.5 py-1.5 rounded-[8px] hover:bg-[#E47777]/10 transition-colors shrink-0 disabled:opacity-50"
                    title="Undo this entry"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Undo
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <SubjectModal
        open={editOpen}
        initialSubject={subject}
        onClose={() => setEditOpen(false)}
        onSave={handleEdit}
      />

      <ConfirmModal
        open={deleteOpen}
        title="Delete Subject?"
        description={`This will permanently remove "${subject.subjectName}" (${subject.subjectCode}) and all ${records.length} attendance records. This action cannot be undone.`}
        confirmLabel="Delete Subject"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
