import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, BookOpen, CheckCircle2, Clock, FileText, Play, ShieldAlert } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, Card, Loading } from '../../components/ui.jsx';
import { BrandSeal } from '../../components/Brand.jsx';

function instructionsFor(test) {
  return [
    `Total duration: ${test.durationMinutes} minutes.`,
    `${test.passageCount || 1} reading passage${test.passageCount === 1 ? '' : 's'}, with ${test.questionCount || 0} questions in total.`,
    'Every question carries one mark.',
    'Answer all questions before submitting.',
    'Once started, the timer cannot be paused or reset.',
    'Switching browser tabs or minimising the examination window will terminate the test and automatically submit your answers.',
  ];
}

export default function ExamInstructions() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    api(`/student/tests/${testId}`).then(setData).catch((e) => setError(e.message));
  }, [testId]);

  const start = async () => {
    setStarting(true);
    setError('');
    try {
      const exam = await api('/student/attempts', { method: 'POST', body: { testId } });
      navigate(`/student/exam/${exam.attempt.id}`, { replace: true });
    } catch (e) {
      if (e.status === 409 && e.activeAttemptId) {
        navigate(`/student/exam/${e.activeAttemptId}`, { replace: true });
        return;
      }
      setError(e.message);
      setStarting(false);
    }
  };

  if (error && !data) return <div className="max-w-3xl mx-auto"><Alert>{error}</Alert></div>;
  if (!data) return <Loading label="Loading examination instructions…" />;
  const { test } = data;

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/student" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-navy mb-4">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to dashboard
      </Link>

      <Card className="overflow-hidden">
        <div className="bg-navy text-white px-7 py-7 flex items-center gap-5">
          <BrandSeal size={76} />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">
              IELTS Academic Reading · Computer-Based Test
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">{test.title}</h1>
            <p className="text-xs text-white/70 mt-1">The Elite Council of Experts · IELTS Online Institute</p>
          </div>
        </div>

        <div className="px-7 py-6">
          {error && <Alert className="mb-5">{error}</Alert>}
          {test.description && <p className="text-sm text-ink leading-relaxed border-l-2 border-gold pl-4 mb-6">{test.description}</p>}

          <div className="grid grid-cols-3 gap-3 mb-7">
            <div className="rounded-md border border-navy/10 bg-ivory/60 p-3.5 text-center">
              <Clock className="w-5 h-5 text-gold-dark mx-auto mb-1.5" />
              <div className="font-serif text-2xl font-semibold text-navy">{test.durationMinutes}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Minutes</div>
            </div>
            <div className="rounded-md border border-navy/10 bg-ivory/60 p-3.5 text-center">
              <BookOpen className="w-5 h-5 text-gold-dark mx-auto mb-1.5" />
              <div className="font-serif text-2xl font-semibold text-navy">{test.passageCount || 3}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Passages</div>
            </div>
            <div className="rounded-md border border-navy/10 bg-ivory/60 p-3.5 text-center">
              <FileText className="w-5 h-5 text-gold-dark mx-auto mb-1.5" />
              <div className="font-serif text-2xl font-semibold text-navy">{test.questionCount || 40}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">Questions</div>
            </div>
          </div>

          <h2 className="font-serif text-xl font-semibold text-navy mb-3">Examination Instructions</h2>
          <ul className="space-y-2.5 mb-6">
            {instructionsFor(test).map((line, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-ink leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-gold-dark mt-0.5 shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-md border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3 mb-6">
            <ShieldAlert className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
            <div className="text-xs text-amber-950 leading-relaxed">
              <p className="font-semibold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Demonstration Anti-Cheating Notice</p>
              <p className="mt-1">
                The examination uses the browser Page Visibility API. Leaving the examination tab, switching tabs, or minimising the window immediately submits your answers and marks the attempt as terminated. This is a demonstration measure; browser-based monitoring is not tamper-proof and should not be considered a guaranteed proctoring solution.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-navy/10 pt-5">
            <p className="text-xs text-muted">The countdown begins the moment you click Start Examination.</p>
            <button className="btn-gold px-7 py-3" onClick={start} disabled={starting}>
              <Play className="w-4 h-4" /> {starting ? 'Preparing Examination…' : 'Start Examination'}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
