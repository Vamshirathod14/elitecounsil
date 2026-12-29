import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Award, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { BrandSeal } from '../components/Brand.jsx';
import { Alert } from '../components/ui.jsx';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [portal, setPortal] = useState(params.get('portal') === 'admin' ? 'admin' : 'student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const requested = params.get('portal');
    if (requested === 'admin' || requested === 'student') setPortal(requested);
  }, [params]);

  if (!loading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedIn = await login(email, password, portal);
      if (!loggedIn?.role) throw new Error('Invalid response from the server. Please try again.');
      navigate(loggedIn.role === 'admin' ? '/admin' : '/student', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <div className="flex-1 flex flex-col lg:flex-row">
      {/* Brand panel */}
      <div className="relative lg:w-[46%] bg-navy text-white flex flex-col items-center justify-center px-8 py-12 border-b-4 border-gold lg:border-b-0 lg:border-r-4">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none" />
        <div className="relative flex flex-col items-center text-center max-w-md">
          <BrandSeal size={168} className="ring-2 ring-gold/60 shadow-elevated" />
          <h1 className="mt-8 font-serif text-4xl font-semibold tracking-wide uppercase leading-tight">
            The Elite Council<br />of Experts
          </h1>
          <div className="mt-4 h-px w-24 bg-gold" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.28em] text-gold-light">
            Global IELTS Excellence
          </p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/65">
            IELTS Online Institute · Est. 2024
          </p>
          <div className="mt-10 grid grid-cols-3 gap-5 w-full border-t border-white/15 pt-7 text-center">
            <div>
              <Award className="w-5 h-5 text-gold-light mx-auto mb-2" />
              <div className="text-[11px] uppercase tracking-wider text-white/70">Academic Reading</div>
            </div>
            <div>
              <ShieldCheck className="w-5 h-5 text-gold-light mx-auto mb-2" />
              <div className="text-[11px] uppercase tracking-wider text-white/70">Secure Examination</div>
            </div>
            <div>
              <Lock className="w-5 h-5 text-gold-light mx-auto mb-2" />
              <div className="text-[11px] uppercase tracking-wider text-white/70">Official Band Scale</div>
            </div>
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark">
            Secure Access
          </p>
          <h2 className="font-serif text-3xl font-semibold text-navy mt-1">Sign in to your portal</h2>
          <p className="text-sm text-muted mt-2">
            Choose your portal and enter your registered credentials to continue.
          </p>

          {/* Portal selector */}
          <div className="mt-7 grid grid-cols-2 gap-2 p-1 rounded-lg bg-navy/5 border border-navy/10">
            {['student', 'admin'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setPortal(role);
                  setEmail('');
                  setError('');
                }}
                className={`py-2.5 rounded-md text-sm font-semibold transition-all ${
                  portal === role
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-navy/70 hover:text-navy'
                }`}
              >
                {role === 'student' ? 'Student Portal' : 'Admin Portal'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && <Alert type="error">{error}</Alert>}

            <div>
              <label className="field-label" htmlFor="login-email">
                {portal === 'admin' ? 'Admin Email' : 'Student Email'}
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={portal === 'admin' ? 'vamshi@gmail.com' : 'student@elitecouncil.edu'}
                className="field-input"
              />
            </div>

            <div>
              <label className="field-label" htmlFor="login-password">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted absolute left-3 top-3" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="field-input pl-9"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
              {submitting ? 'Signing in…' : `Enter ${portal === 'admin' ? 'Admin' : 'Student'} Portal`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

        </div>
      </div>
      </div>

      <footer className="bg-navy text-white/80 border-t border-gold/40 py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-[11px] uppercase tracking-[0.14em] text-white/60">
            © {new Date().getFullYear()} The Elite Council of Experts · IELTS Online Institute
          </p>
          <p className="text-xs">
            Designed &amp; Developed by <span className="font-semibold text-gold-light">V Soft</span>
            <span className="text-white/40 mx-1.5">·</span>
            <span className="italic text-white/75">Crafting Code &amp; Powering Ideas</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
