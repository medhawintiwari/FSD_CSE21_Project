import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  BookOpen,
  CheckCircle2,
  XCircle,
  Ban,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { api, statusMeta } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CircularProgress } from '../components/CircularProgress.jsx';
import { SubjectCard } from '../components/SubjectCard.jsx';
import { SubjectModal } from '../components/SubjectModal.jsx';
import { DashboardSkeleton } from '../components/Skeletons.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadOverview = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.getOverview();
      setData(res);
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleAddSubject = async (payload) => {
    await api.createSubject(payload);
    toast.success(`${payload.subjectCode} added.`);
    await loadOverview({ silent: true });
  };

  const handleQuickLog = async (subjectId, status) => {
    setBusyId(subjectId);
    // Optimistic subject count bump before server confirms
    const previous = data;
    setData((curr) => {
      if (!curr) return curr;
      const nextSubjects = curr.subjects.map((s) => {
        if (s._id !== subjectId) return s;
        const attended = s.attended + (status === 'attended' ? 1 : 0);
        const missed = s.missed + (status === 'missed' ? 1 : 0);
        const cancelled = s.cancelled + (status === 'cancelled' ? 1 : 0);
        const conducted = attended + missed;
        const percentage = conducted === 0 ? 0 : Number(((attended / conducted) * 100).toFixed(2));
        return { ...s, attended, missed, cancelled, conducted, percentage, hasData: conducted > 0 };
      });
      return { ...curr, subjects: nextSubjects };
    });

    try {
      await api.logAttendance(subjectId, { status });
      await loadOverview({ silent: true });
      const label =
        status === 'attended' ? 'Marked attended' : status === 'missed' ? 'Marked missed' : 'Marked cancelled';
      toast.success(label);
    } catch (err) {
      setData(previous);
      toast.error(err.message || 'Could not log attendance.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading && !data) return <DashboardSkeleton />;

  const overview = data?.overview || {
    overallPercentage: 0,
    hasData: false,
    totalConducted: 0,
    totalAttended: 0,
    totalMissed: 0,
    totalCancelled: 0,
    below75Count: 0,
    totalSafeBunks: 0,
    overallStatus: 'no_data',
  };
  const subjects = data?.subjects || [];
  const trend = data?.trend || [];

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = (user?.name || 'Student').split(' ')[0];
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const overallMeta = statusMeta(overview.overallStatus);

  const metrics = [
    {
      label: 'Total Conducted',
      value: overview.totalConducted,
      icon: BookOpen,
      tone: 'text-[#F5F5F5]',
    },
    {
      label: 'Attended',
      value: overview.totalAttended,
      icon: CheckCircle2,
      tone: 'text-[#70C99A]',
    },
    {
      label: 'Missed',
      value: overview.totalMissed,
      icon: XCircle,
      tone: 'text-[#E47777]',
    },
    {
      label: 'Cancelled',
      value: overview.totalCancelled,
      icon: Ban,
      tone: 'text-[#929292]',
    },
    {
      label: 'Below 75%',
      value: overview.below75Count,
      icon: AlertTriangle,
      tone: overview.below75Count > 0 ? 'text-[#E47777]' : 'text-[#70C99A]',
    },
    {
      label: 'Safe Bunks Total',
      value: overview.totalSafeBunks,
      icon: ShieldCheck,
      tone: 'text-[#C5A46D]',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#5F5F5F]">{dateLabel}</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5]">
            {greeting}, {firstName}.
          </h1>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Add Subject
        </button>
      </div>

      {/* Overview Hero + Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 surface-card p-6 flex flex-col items-center justify-between text-center">
          <div className="w-full flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#929292]">Overall Attendance</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${overallMeta.bg} ${overallMeta.text} ${overallMeta.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${overallMeta.dot}`} />
              {overallMeta.label}
            </span>
          </div>

          <CircularProgress
            percentage={overview.overallPercentage}
            hasData={overview.hasData}
            status={overview.overallStatus}
            size={162}
            strokeWidth={11}
            label="Overall"
            sublabel={
              overview.hasData
                ? `${overview.totalAttended}/${overview.totalConducted}`
                : 'No classes yet'
            }
          />

          <div className="w-full mt-4 h-12">
            {trend.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="goldFade" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C5A46D" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#C5A46D" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#161616',
                      border: '1px solid #2A2A2A',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#F5F5F5',
                    }}
                    formatter={(v) => [`${v}%`, 'Cumulative']}
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativePercentage"
                    stroke="#C5A46D"
                    strokeWidth={1.75}
                    fill="url(#goldFade)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-[11px] text-[#5F5F5F] pt-4">
                Trend line appears after logging on multiple days.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {metrics.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="surface-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#929292]">{label}</span>
                <Icon className={`w-4 h-4 ${tone} opacity-80`} />
              </div>
              <p className={`mt-4 text-3xl font-semibold tracking-tight tabular ${tone}`}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subjects Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#F5F5F5]">Your Subjects</h2>
            <p className="text-xs text-[#929292] mt-0.5">
              Quick-log classes or click any subject for the full bunk calculator and history.
            </p>
          </div>
          {subjects.length > 0 && (
            <Link
              to="/subjects"
              className="text-xs font-medium text-[#929292] hover:text-[#C5A46D] inline-flex items-center gap-1 transition-colors"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {subjects.length === 0 ? (
          <div className="surface-card p-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-[12px] bg-[#1D1D1D] border border-[#2A2A2A] flex items-center justify-center text-[#C5A46D]">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="mt-4 text-base font-medium text-[#F5F5F5]">No subjects added yet</h3>
            <p className="mt-1.5 text-sm text-[#929292] max-w-sm mx-auto">
              Add your first college course to start tracking attendance, safe bunks, and recovery
              streaks.
            </p>
            <button onClick={() => setModalOpen(true)} className="btn-gold mt-6">
              <Plus className="w-4 h-4" />
              Add Your First Subject
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject._id}
                subject={subject}
                onQuickLog={handleQuickLog}
                busyId={busyId}
              />
            ))}
          </div>
        )}
      </section>

      <SubjectModal
        open={modalOpen}
        defaultReq={user?.defaultRequiredPercentage || 75}
        onClose={() => setModalOpen(false)}
        onSave={handleAddSubject}
      />
    </div>
  );
}
