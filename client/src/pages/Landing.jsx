import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calculator, ShieldCheck, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#090909] ambient-glow subtle-grid text-[#F5F5F5] flex flex-col">
      {/* Subtle top nav */}
      <header className="sticky top-0 z-20 border-b border-[#181818] bg-[#090909]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#C5A46D]" />
            <span className="text-[13px] font-semibold tracking-[0.22em]">ATTENDANCE.</span>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary">
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=login"
                  className="text-sm text-[#929292] hover:text-[#F5F5F5] transition-colors px-3 py-2"
                >
                  Log in
                </Link>
                <Link to="/auth?mode=register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col justify-center">
        <section className="max-w-6xl mx-auto w-full px-6 pt-20 pb-16 lg:pt-28 lg:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#111111] px-3.5 py-1.5 text-xs text-[#929292] mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5A46D]" />
              Stay present. Stay ahead.
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-semibold tracking-[-0.035em] leading-[1.04] text-[#F5F5F5]">
              Precision tracking for every lecture.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#929292] leading-relaxed max-w-xl">
              Know your exact attendance percentage, how many classes you can safely skip, and the
              exact streak needed to stay above requirement — in one quiet, monochromatic workspace.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/auth?mode=register'}
                className="btn-gold px-5 py-3 text-sm"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!isAuthenticated && (
                <Link to="/auth?mode=login" className="btn-ghost px-5 py-3 text-sm">
                  I already have an account
                </Link>
              )}
            </div>
          </motion.div>

          {/* Minimal interface preview */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-16 rounded-[14px] border border-[#262626] bg-[#111111]/90 backdrop-blur-md p-5 sm:p-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-[12px] border border-[#242424] bg-[#161616] p-5">
                <div className="flex items-center justify-between text-xs text-[#929292]">
                  <span>BCS301</span>
                  <span className="text-[#70C99A]">Safe</span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#F5F5F5]">Data Structures</p>
                <p className="mt-4 text-3xl font-semibold tabular">85.0%</p>
                <div className="mt-3 h-1.5 rounded-full bg-[#242424] overflow-hidden">
                  <div className="h-full w-[85%] rounded-full bg-[#70C99A]" />
                </div>
                <p className="mt-2.5 text-xs text-[#929292]">
                  Safe bunks remaining: <span className="text-[#F5F5F5] tabular">2</span>
                </p>
              </div>

              <div className="rounded-[12px] border border-[#242424] bg-[#161616] p-5">
                <div className="flex items-center justify-between text-xs text-[#929292]">
                  <span>BCS302</span>
                  <span className="text-[#C5A46D]">Warning</span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#F5F5F5]">Computer Org &amp; Arch</p>
                <p className="mt-4 text-3xl font-semibold tabular">76.2%</p>
                <div className="mt-3 h-1.5 rounded-full bg-[#242424] overflow-hidden">
                  <div className="h-full w-[76.2%] rounded-full bg-[#C5A46D]" />
                </div>
                <p className="mt-2.5 text-xs text-[#929292]">
                  Safe bunks remaining: <span className="text-[#F5F5F5] tabular">0</span>
                </p>
              </div>

              <div className="rounded-[12px] border border-[#242424] bg-[#161616] p-5">
                <div className="flex items-center justify-between text-xs text-[#929292]">
                  <span>BCS303</span>
                  <span className="text-[#E47777]">Critical</span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#F5F5F5]">Discrete Structures (DSTL)</p>
                <p className="mt-4 text-3xl font-semibold tabular">68.8%</p>
                <div className="mt-3 h-1.5 rounded-full bg-[#242424] overflow-hidden">
                  <div className="h-full w-[68.8%] rounded-full bg-[#E47777]" />
                </div>
                <p className="mt-2.5 text-xs text-[#E47777]">
                  Attend next <span className="tabular font-medium">4</span> classes
                </p>
              </div>
            </div>
          </motion.div>

          {/* 3-pillar summary */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#1D1D1D] pt-12">
            <div>
              <div className="w-9 h-9 rounded-[10px] bg-[#161616] border border-[#262626] flex items-center justify-center text-[#C5A46D]">
                <Calculator className="w-4 h-4" />
              </div>
              <h3 className="mt-4 text-sm font-medium text-[#F5F5F5]">Exact Bunk Math</h3>
              <p className="mt-1.5 text-sm text-[#929292] leading-relaxed">
                Server-verified formulas exclude cancelled classes and handle custom thresholds per
                subject.
              </p>
            </div>
            <div>
              <div className="w-9 h-9 rounded-[10px] bg-[#161616] border border-[#262626] flex items-center justify-center text-[#C5A46D]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="mt-4 text-sm font-medium text-[#F5F5F5]">One-Tap Logging</h3>
              <p className="mt-1.5 text-sm text-[#929292] leading-relaxed">
                Mark Attended, Missed, or Cancelled with instant feedback and full entry history
                with undo.
              </p>
            </div>
            <div>
              <div className="w-9 h-9 rounded-[10px] bg-[#161616] border border-[#262626] flex items-center justify-center text-[#C5A46D]">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="mt-4 text-sm font-medium text-[#F5F5F5]">Quiet Analytics</h3>
              <p className="mt-1.5 text-sm text-[#929292] leading-relaxed">
                Minimal dark charts highlight trends, subject comparisons, and courses needing
                attention.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#181818]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between text-xs text-[#5F5F5F]">
          <span>ATTENDANCE. — Smart College Attendance Tracker</span>
          <span>Stay present. Stay ahead.</span>
        </div>
      </footer>
    </div>
  );
}
