import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, X, Ban } from 'lucide-react';
import { formatPct, statusMeta } from '../api/client.js';

export function SubjectCard({ subject, onQuickLog, busyId }) {
  const meta = statusMeta(subject.status);
  const isBusy = busyId === subject._id;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card-hover p-5 flex flex-col justify-between gap-4 group"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium tracking-[0.08em] uppercase text-[#929292]">
                {subject.subjectCode}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${meta.bg} ${meta.text} ${meta.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
              </span>
            </div>
            <Link
              to={`/subjects/${subject._id}`}
              className="mt-1.5 block text-[15px] font-medium text-[#F5F5F5] truncate hover:text-[#C5A46D] transition-colors"
            >
              {subject.subjectName}
            </Link>
          </div>
          <Link
            to={`/subjects/${subject._id}`}
            className="p-1.5 rounded-[8px] text-[#5F5F5F] hover:text-[#F5F5F5] hover:bg-[#242424] transition-colors shrink-0"
            title="View subject details"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-5 flex items-baseline justify-between">
          <span className="text-[30px] font-semibold tracking-tight text-[#F5F5F5] tabular leading-none">
            {formatPct(subject.percentage, subject.hasData)}
          </span>
          <span className="text-xs text-[#929292] tabular">
            {subject.attended} / {subject.conducted} attended
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 relative h-1.5 w-full rounded-full bg-[#242424] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${meta.bar}`}
            style={{ width: `${subject.hasData ? Math.min(100, subject.percentage) : 0}%` }}
          />
          <div
            className="absolute top-0 bottom-0 w-px bg-[#F5F5F5]/40"
            style={{ left: `${subject.requiredPercentage}%` }}
            title={`Target: ${subject.requiredPercentage}%`}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          {subject.hasData ? (
            subject.isBelowRequired ? (
              <span className="text-[#E47777]">
                {subject.unreachable
                  ? '100% target unreachable'
                  : `Attend next ${subject.classesRequired} class${
                      subject.classesRequired === 1 ? '' : 'es'
                    }`}
              </span>
            ) : (
              <span className="text-[#929292]">
                Safe bunks:{' '}
                <strong className="text-[#F5F5F5] font-medium tabular">{subject.safeBunks}</strong>
              </span>
            )
          ) : (
            <span className="text-[#5F5F5F]">Log first class to calculate</span>
          )}
          <span className="text-[#5F5F5F] tabular">Req {subject.requiredPercentage}%</span>
        </div>
      </div>

      {/* Quick log controls */}
      {onQuickLog && (
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#222222]">
          <button
            disabled={isBusy}
            onClick={() => onQuickLog(subject._id, 'attended')}
            className="inline-flex items-center justify-center gap-1 rounded-[8px] border border-[#262626] bg-[#111111] py-1.5 text-[11px] font-medium text-[#70C99A] hover:border-[#70C99A]/40 hover:bg-[#70C99A]/10 transition-all disabled:opacity-50"
          >
            <Check className="w-3 h-3" />
            Present
          </button>
          <button
            disabled={isBusy}
            onClick={() => onQuickLog(subject._id, 'missed')}
            className="inline-flex items-center justify-center gap-1 rounded-[8px] border border-[#262626] bg-[#111111] py-1.5 text-[11px] font-medium text-[#E47777] hover:border-[#E47777]/40 hover:bg-[#E47777]/10 transition-all disabled:opacity-50"
          >
            <X className="w-3 h-3" />
            Missed
          </button>
          <button
            disabled={isBusy}
            onClick={() => onQuickLog(subject._id, 'cancelled')}
            className="inline-flex items-center justify-center gap-1 rounded-[8px] border border-[#262626] bg-[#111111] py-1.5 text-[11px] font-medium text-[#929292] hover:border-[#404040] hover:bg-[#1F1F1F] transition-all disabled:opacity-50"
          >
            <Ban className="w-3 h-3" />
            Cancel
          </button>
        </div>
      )}
    </motion.div>
  );
}
