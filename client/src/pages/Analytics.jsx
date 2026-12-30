import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
  PieChart,
  Pie,
} from 'recharts';
import { AlertTriangle, ArrowUpRight, BarChart3 } from 'lucide-react';
import { api, formatPct, formatShortDate, statusMeta } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { DashboardSkeleton } from '../components/Skeletons.jsx';

const tooltipStyle = {
  backgroundColor: '#161616',
  border: '1px solid #2A2A2A',
  borderRadius: '10px',
  fontSize: '12px',
  color: '#F5F5F5',
};

export default function Analytics() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.getSubjectsAnalytics();
        if (active) setData(res);
      } catch (err) {
        toast.error(err.message || 'Failed to load analytics.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [toast]);

  if (loading) return <DashboardSkeleton />;

  const comparison = data?.comparison || [];
  const atRisk = data?.atRisk || [];
  const trend = (data?.trend || []).map((t) => ({ ...t, label: formatShortDate(t.date) }));
  const totals = data?.totals || { attended: 0, missed: 0, cancelled: 0, conducted: 0 };

  const pieData = [
    { name: 'Attended', value: totals.attended, color: '#70C99A' },
    { name: 'Missed', value: totals.missed, color: '#E47777' },
  ].filter((d) => d.value > 0);

  if (comparison.length === 0) {
    return (
      <div className="space-y-6 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5]">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-[#929292]">
            Visual insights across your subjects and attendance trends.
          </p>
        </div>
        <div className="surface-card p-14 text-center">
          <BarChart3 className="w-6 h-6 mx-auto text-[#5F5F5F]" />
          <p className="mt-3 text-sm text-[#F5F5F5]">Not enough data yet</p>
          <p className="mt-1 text-xs text-[#929292] max-w-sm mx-auto">
            Add subjects and log a few classes to unlock comparisons, trends, and risk insights.
          </p>
          <Link to="/subjects" className="btn-primary mt-5">
            Go to My Subjects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5]">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-[#929292]">
          Compare subject performance, track cumulative momentum, and identify classes at risk.
        </p>
      </div>

      {/* Subject-wise comparison */}
      <div className="surface-card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-[#F5F5F5]">
              Subject-wise Attendance Comparison
            </h2>
            <p className="text-xs text-[#929292] mt-0.5">
              Dashed reference line indicates the standard 75% benchmark.
            </p>
          </div>
        </div>
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison} margin={{ top: 10, right: 12, left: -16, bottom: 8 }}>
              <CartesianGrid stroke="#1F1F1F" vertical={false} />
              <XAxis
                dataKey="subjectCode"
                stroke="#5F5F5F"
                tick={{ fill: '#929292', fontSize: 12 }}
                axisLine={{ stroke: '#262626' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                stroke="#5F5F5F"
                tick={{ fill: '#929292', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                contentStyle={tooltipStyle}
                formatter={(val, _name, item) => [
                  `${val}% (${item.payload.attended}/${item.payload.conducted})`,
                  item.payload.subjectName,
                ]}
              />
              <ReferenceLine y={75} stroke="#C5A46D" strokeDasharray="4 4" strokeOpacity={0.75} />
              <Bar dataKey="percentage" radius={[8, 8, 0, 0]} maxBarSize={52}>
                {comparison.map((entry) => (
                  <Cell key={entry._id} fill={statusMeta(entry.status).color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trend + Attended vs Missed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 surface-card p-6">
          <h2 className="text-base font-semibold text-[#F5F5F5]">Attendance Trend Over Time</h2>
          <p className="text-xs text-[#929292] mt-0.5 mb-5">
            Cumulative attendance percentage across all conducted lectures.
          </p>
          {trend.length > 0 ? (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C5A46D" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#C5A46D" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1F1F1F" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#5F5F5F"
                    tick={{ fill: '#929292', fontSize: 11 }}
                    axisLine={{ stroke: '#262626' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#5F5F5F"
                    tick={{ fill: '#929292', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val) => [`${val}%`, 'Cumulative']}
                  />
                  <ReferenceLine y={75} stroke="#444444" strokeDasharray="3 3" />
                  <Area
                    type="monotone"
                    dataKey="cumulativePercentage"
                    stroke="#C5A46D"
                    strokeWidth={2}
                    fill="url(#trendGrad)"
                    activeDot={{ r: 4, fill: '#C5A46D', stroke: '#090909', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-[#5F5F5F]">
              Log classes to see your cumulative trend over time.
            </div>
          )}
        </div>

        <div className="lg:col-span-4 surface-card p-6 flex flex-col">
          <h2 className="text-base font-semibold text-[#F5F5F5]">Attended vs Missed</h2>
          <p className="text-xs text-[#929292] mt-0.5">Cancelled classes excluded.</p>
          <div className="flex-1 min-h-[200px] flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={3}
                    stroke="#090909"
                    strokeWidth={2}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-[#5F5F5F]">No conducted classes yet.</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#222222]">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#929292]">
                <span className="w-2 h-2 rounded-full bg-[#70C99A]" />
                Attended
              </span>
              <p className="mt-1 text-xl font-semibold tabular text-[#F5F5F5]">{totals.attended}</p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#929292]">
                <span className="w-2 h-2 rounded-full bg-[#E47777]" />
                Missed
              </span>
              <p className="mt-1 text-xl font-semibold tabular text-[#F5F5F5]">{totals.missed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subjects at Risk */}
      <div className="surface-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#222222] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#C5A46D]" />
            <h2 className="text-base font-semibold text-[#F5F5F5]">Subjects at Risk</h2>
          </div>
          <span className="text-xs text-[#929292] tabular">{atRisk.length} flagged</span>
        </div>

        {atRisk.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#70C99A]">
            All active subjects are comfortably above their attendance buffer.
          </div>
        ) : (
          <ul className="divide-y divide-[#1F1F1F]">
            {atRisk.map((s) => {
              const meta = statusMeta(s.status);
              return (
                <li
                  key={s._id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#191919] transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-[0.08em] text-[#929292]">
                        {s.subjectCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${meta.bg} ${meta.text} ${meta.border}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#F5F5F5]">{s.subjectName}</p>
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular" style={{ color: meta.color }}>
                        {formatPct(s.percentage, s.conducted > 0)}
                      </p>
                      <p className="text-[11px] text-[#929292]">
                        {s.isBelowRequired
                          ? s.unreachable
                            ? 'Target unreachable'
                            : `Need ${s.classesRequired} consecutive`
                          : 'Close to minimum'}
                      </p>
                    </div>
                    <Link
                      to={`/subjects/${s._id}`}
                      className="p-2 rounded-[8px] border border-[#262626] text-[#929292] hover:text-[#F5F5F5] hover:bg-[#222222] transition-colors"
                      aria-label={`Open ${s.subjectName}`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
