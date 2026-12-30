import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Auth() {
  const [params, setParams] = useSearchParams();
  const initialMode = params.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const paramMode = params.get('mode');
    if (paramMode === 'register' || paramMode === 'login') {
      setMode(paramMode);
    }
  }, [params]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setParams({ mode: next }, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({ name: name.trim(), email: email.trim(), password });
        toast.success('Welcome to ATTENDANCE. Account created.');
      } else {
        await login({ email: email.trim(), password });
        toast.success('Signed in successfully.');
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#F5F5F5] flex flex-col">
      <header className="px-6 h-16 flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#C5A46D]" />
          <span className="text-[13px] font-semibold tracking-[0.22em]">ATTENDANCE.</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-[420px] animate-fade-up">
          <div className="mb-7">
            <h1 className="text-2xl font-semibold tracking-tight text-[#F5F5F5]">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="mt-1.5 text-sm text-[#929292]">
              {mode === 'login'
                ? 'Sign in to check your attendance and safe bunk limits.'
                : 'Start tracking every subject in under a minute.'}
            </p>
          </div>

          <div className="surface-card p-6">
            {/* Segmented switch */}
            <div className="grid grid-cols-2 p-1 rounded-[10px] bg-[#111111] border border-[#222222] mb-5">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 text-xs font-medium rounded-[8px] transition-all ${
                  mode === 'login'
                    ? 'bg-[#222222] text-[#F5F5F5]'
                    : 'text-[#929292] hover:text-[#F5F5F5]'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2 text-xs font-medium rounded-[8px] transition-all ${
                  mode === 'register'
                    ? 'bg-[#222222] text-[#F5F5F5]'
                    : 'text-[#929292] hover:text-[#F5F5F5]'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-[10px] border border-[#E47777]/30 bg-[#E47777]/10 px-3.5 py-2.5 text-xs text-[#E47777]">
                  {error}
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-[#929292] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Alex Rivera"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#929292] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#929292] mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input-field pr-10"
                    placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={mode === 'register' ? 6 : 1}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F5F5F] hover:text-[#F5F5F5]"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full mt-2">
                {submitting
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                  ? 'Sign in'
                  : 'Create account'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-xs text-[#5F5F5F]">
            Stay present. Stay ahead.
          </p>
        </div>
      </main>
    </div>
  );
}
