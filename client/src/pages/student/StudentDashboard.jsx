import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  Play,
  Trophy,
  Award,
  Timer,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, Card, EmptyState, Loading, PageHeader, StatCard } from '../../components/ui.jsx';
import { BrandSeal } from '../../components/Brand.jsx';
import { formatDate, formatTime, statusLabel } from '../../lib/constants.js';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [startingId, setStartingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api('/student/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  const startExam = async (testId) => {
    if (startingId) return;
    setStartingId(testId);
    setError('');
    try {
      const exam = await api('/student/attempts', { method: 'POST', body: { testId } });
      navigate(`/student/exam/${exam.attempt.id}`);
    } catch (e) {
      if (e.status === 409 && e.activeAttemptId) {
        navigate(`/student/exam/${e.activeAttemptId}`);
        return;
      }
      setError(e.message);
      setStartingId(null);
    }
  };

  if (error && !data) return <Alert>{error}</Alert>;
  if (!data) return <Loading label="Loading your dashboard…" />;

  const { student, tests, attempts, activeAttempt, stats } = data;

  return (
    <div>
      {/* Welcome */}
      <Card className="mb-6 overflow-hidden">
        <div className="bg-navy text-white px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <BrandSeal size={76} />
          <div className="flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light">
              Global IELTS Excellence
            </p>
            <h1 className="font-serif text-3xl font-semibold mt-1">Welcome, {student.name}</h1>
            <p className="text-sm text-white/75 mt-1">
              Prepare for the IELTS Academic Reading module under genuine timed examination conditions.
            </p>
          </div>
          <div className="hidden lg:block text-right border-l border-white/15 pl-6">
            <div className="text-[10px] uppercase tracking-[0.16em] text-white/60">English Language Testing System</div>
            <div className="font-serif text-xl text-gold-light mt-1">Academic Reading</div>
            <div className="text-xs text-white/60 mt-0.5">Timed online examination</div>
          </div>
        </div>
      </Card>

      {error && <Alert className="mb-4" onClose={() => setError('')}>{error}</Alert>}

      {activeAttempt && (
        <Alert type="warning" className="mb-6 flex-wrap">
          <div className="flex-1">
            <strong>You have an examination in progress:</strong> {activeAttempt.testTitle}. The timer is still running and cannot be paused.
          </div>
          <Link to={`/student/exam/${activeAttempt.id}`} className="btn-primary py-1.5 text-xs">
            Resume Examination <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        <StatCard label="Available Mock Tests" value={stats.testsAvailable} icon={FileText} />
        <StatCard label="Completed Attempts" value={stats.attemptsCompleted} icon={BookOpen} />
        <StatCard label="Average Reading Band" value={stats.attemptsCompleted ? stats.averageBand.toFixed(2) : '—'} icon={Award} />
        <StatCard label="Best Band" value={stats.attemptsCompleted ? stats.bestBand.toFixed(1) : '—'} icon={Trophy} />
      </div>

      <PageHeader title="Available Mock Examinations" subtitle="Click a test card to start the timer and begin your examination immediately." />

      {tests.length === 0 ? (
        <Card><EmptyState title="No mock tests published yet" description="Your institute administrator will publish reading examinations here shortly." /></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {tests.map((t) => (
            <div
              key={t._id}
              role="button"
              tabIndex={0}
              onClick={() => startExam(t._id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && startExam(t._id)}
              className="group cursor-pointer rounded-lg border border-navy/15 bg-white hover:border-gold hover:shadow-elevated transition-all overflow-hidden focus:outline-none focus:ring-2 focus:ring-gold"
            >
              <div className="bg-navy px-6 py-4 flex items-center justify-between gap-4 text-white border-b-2 border-gold">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                    IELTS Academic Reading · Click to Start
                  </div>
                  <h3 className="font-serif text-xl font-semibold mt-0.5 truncate">{t.title}</h3>
                </div>
                <div className="shrink-0 text-center rounded-md border border-gold/50 bg-white/10 px-3.5 py-2">
                  <div className="flex items-center justify-center gap-1.5 font-mono text-xl font-bold text-gold-light tabular-nums">
                    <Timer className="w-4 h-4" />
                    {formatTime((t.durationMinutes || 60) * 60)}
                  </div>
                  <div className="text-[9px] uppercase tracking-[0.16em] text-white/65">Timer</div>
                </div>
              </div>

              <div className="p-6">
                {t.description && <p className="text-sm text-muted leading-relaxed">{t.description}</p>}
                <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-navy/10 text-xs text-ink">
                  <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-gold-dark" /> {t.durationMinutes} minutes</span>
                  <span className="inline-flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-gold-dark" /> {t.passageCount} passage{t.passageCount !== 1 ? 's' : ''}</span>
                  <span className="inline-flex items-center gap-1.5"><FileText className="w-4 h-4 text-gold-dark" /> {t.questionCount} questions</span>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-muted">The countdown begins as soon as you click.</span>
                  <span className="btn-gold">
                    <Play className="w-4 h-4" />
                    {startingId === t._id ? 'Starting…' : 'Start Exam'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8">
        <PageHeader title="Previous Examination Results" subtitle="Your reading performance history and band progression." />
        {attempts.length === 0 ? (
          <Card><EmptyState title="No results yet" description="Complete a mock examination to view your IELTS Reading band and answer review." /></Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ivory/80 border-b border-navy/10 text-[11px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3 text-left">Test</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-center">Score</th>
                    <th className="px-4 py-3 text-center">Band</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-5 py-3 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/8">
                  {attempts.map((a) => (
                    <tr key={a.id} className="hover:bg-ivory/40">
                      <td className="px-5 py-3.5 font-medium text-ink">{a.testTitle}</td>
                      <td className="px-4 py-3.5 text-xs text-muted">{formatDate(a.submittedAt)}</td>
                      <td className="px-4 py-3.5 text-center">{a.score}/{a.totalQuestions || 40}</td>
                      <td className="px-4 py-3.5 text-center font-serif text-lg font-semibold text-navy">{a.band.toFixed(1)}</td>
                      <td className="px-4 py-3.5">
                        <Badge tone={a.status === 'completed' ? 'green' : a.status === 'terminated' ? 'red' : 'amber'}>
                          {statusLabel(a.status)}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link to={`/student/result/${a.id}`} className="btn-outline px-3 py-1.5 text-xs inline-flex">
                          View Report <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
      <p className="text-[11px] text-muted mt-6 flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5" /> Browser-based tab monitoring is a demonstration anti-cheating measure, not a guaranteed proctoring solution.
      </p>
    </div>
  );
}
