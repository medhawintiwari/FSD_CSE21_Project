import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, BookOpen } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { SubjectCard } from '../components/SubjectCard.jsx';
import { SubjectModal } from '../components/SubjectModal.jsx';
import { DashboardSkeleton } from '../components/Skeletons.jsx';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'safe', label: 'Safe' },
  { key: 'warning', label: 'Warning' },
  { key: 'critical', label: 'Critical' },
];

export default function Subjects() {
  const { user } = useAuth();
  const toast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const loadSubjects = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const res = await api.getSubjects();
        setSubjects(res.subjects || []);
      } catch (err) {
        toast.error(err.message || 'Failed to load subjects.');
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const handleAdd = async (payload) => {
    await api.createSubject(payload);
    toast.success(`${payload.subjectCode} added.`);
    await loadSubjects({ silent: true });
  };

  const handleQuickLog = async (subjectId, status) => {
    setBusyId(subjectId);
    try {
      const res = await api.logAttendance(subjectId, { status });
      setSubjects((curr) =>
        curr.map((s) => (s._id === subjectId ? { ...res.subject, totalRecords: res.subject.attendanceRecords?.length || 0 } : s))
      );
      toast.success(
        status === 'attended' ? 'Marked attended' : status === 'missed' ? 'Marked missed' : 'Marked cancelled'
      );
    } catch (err) {
      toast.error(err.message || 'Failed to log attendance.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      if (filter !== 'all' && s.status !== filter) return false;
      if (!q) return true;
      return (
        s.subjectName.toLowerCase().includes(q) || s.subjectCode.toLowerCase().includes(q)
      );
    });
  }, [subjects, query, filter]);

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5]">
            My Subjects
          </h1>
          <p className="mt-1 text-sm text-[#929292]">
            Manage courses, set custom attendance requirements, and log classes quickly.
          </p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Add Subject
        </button>
      </div>

      {/* Controls */}
      <div className="surface-card p-3 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-[#5F5F5F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="input-field pl-10 bg-black/30 border-white/[0.08]"
            placeholder="Search by name or code..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all backdrop-blur-md ${
                filter === f.key
                  ? 'bg-[#F5F5F5] text-[#090909] border-[#F5F5F5]'
                  : 'bg-white/[0.03] text-[#929292] border-white/[0.08] hover:text-[#F5F5F5] hover:bg-white/[0.07]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <BookOpen className="w-6 h-6 mx-auto text-[#5F5F5F]" />
          <p className="mt-3 text-sm text-[#F5F5F5]">
            {subjects.length === 0 ? 'No subjects yet.' : 'No matching subjects found.'}
          </p>
          <p className="mt-1 text-xs text-[#929292]">
            {subjects.length === 0
              ? 'Click "Add Subject" to create your first course.'
              : 'Try adjusting your search or filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <SubjectCard
              key={s._id}
              subject={s}
              onQuickLog={handleQuickLog}
              busyId={busyId}
            />
          ))}
        </div>
      )}

      <SubjectModal
        open={modalOpen}
        defaultReq={user?.defaultRequiredPercentage || 75}
        onClose={() => setModalOpen(false)}
        onSave={handleAdd}
      />
    </div>
  );
}
