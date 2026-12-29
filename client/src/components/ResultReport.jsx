import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, FileWarning, XCircle, MinusCircle } from 'lucide-react';
import { BrandSeal } from './Brand.jsx';
import { Badge, Card } from './ui.jsx';
import { BAND_TABLE, formatDate, formatTime } from '../lib/constants.js';

function displayAnswer(answer) {
  if (answer === undefined || answer === null || answer === '') return '—';
  if (Array.isArray(answer)) return answer.length ? answer.join(', ') : '—';
  return String(answer);
}

export default function ResultReport({ report }) {
  const { attempt, review } = report;
  const [filter, setFilter] = useState('all');
  const [showBandTable, setShowBandTable] = useState(false);

  const filtered = useMemo(
    () => review.filter((r) => filter === 'all' || r.status === filter),
    [review, filter]
  );

  const statusTone =
    attempt.status === 'completed' ? 'green' : attempt.status === 'terminated' ? 'red' : 'amber';

  return (
    <div className="space-y-6">
      {/* Report header */}
      <Card className="overflow-hidden">
        <div className="bg-navy text-white px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <BrandSeal size={72} />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light">
                The Elite Council of Experts · IELTS Online Institute
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                IELTS Academic Reading Report
              </h1>
              <p className="text-xs text-white/70 mt-1">{attempt.testTitle}</p>
            </div>
          </div>
          <Badge tone={statusTone} className="text-xs px-3 py-1">
            {attempt.status === 'completed'
              ? 'Completed'
              : attempt.status === 'time_expired'
              ? 'Time Expired'
              : 'Terminated — Tab Switching'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-navy/10">
          {/* Candidate metadata */}
          <div className="p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted mb-3">
              Candidate & Examination Details
            </h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Candidate</dt><dd className="font-semibold text-right">{attempt.studentName}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Email</dt><dd className="text-right truncate">{attempt.studentEmail}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Test</dt><dd className="font-medium text-right max-w-[180px] truncate">{attempt.testTitle}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Examination date</dt><dd className="text-right">{formatDate(attempt.startedAt)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Submitted</dt><dd className="text-right">{formatDate(attempt.submittedAt)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Time used</dt><dd className="text-right font-medium">{formatTime(attempt.timeUsedSeconds)}</dd></div>
            </dl>
          </div>

          {/* Band hero */}
          <div className="p-6 flex flex-col items-center justify-center text-center bg-ivory/40">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              IELTS Academic Reading Band
            </p>
            <div className="font-serif text-7xl font-semibold text-navy leading-none mt-2">
              {Number(attempt.band).toFixed(1)}
            </div>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1 text-sm font-semibold text-navy">
              {attempt.score} / {attempt.totalQuestions || 40} correct
            </div>
            <button
              type="button"
              onClick={() => setShowBandTable((v) => !v)}
              className="mt-3 text-xs font-medium text-gold-dark hover:underline"
            >
              {showBandTable ? 'Hide' : 'View'} indicative band conversion
            </button>
          </div>

          {/* Breakdown */}
          <div className="p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted mb-3">
              Score Breakdown
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800"><CheckCircle2 className="w-4 h-4" /> Correct</span>
                <span className="font-serif text-xl font-semibold text-emerald-900">{attempt.correctCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-red-800"><XCircle className="w-4 h-4" /> Incorrect</span>
                <span className="font-serif text-xl font-semibold text-red-900">{attempt.incorrectCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-700"><MinusCircle className="w-4 h-4" /> Unanswered</span>
                <span className="font-serif text-xl font-semibold text-slate-800">{attempt.unansweredCount}</span>
              </div>
            </div>
            <p className="text-[11px] text-muted mt-3 flex items-start gap-1.5">
              <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0" /> Every question carries one mark. Scores are evaluated on the server against the secured answer key.
            </p>
          </div>
        </div>

        {(attempt.status === 'terminated' || attempt.status === 'time_expired') && (
          <div className="border-t border-navy/10 px-6 py-3.5 bg-amber-50/70 flex items-start gap-2.5 text-sm text-amber-950">
            <FileWarning className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
            <div>
              <span className="font-semibold">
                {attempt.status === 'terminated' ? 'Examination terminated due to tab switching.' : 'Examination submitted automatically when time expired.'}
              </span>
              {attempt.terminationReason && <p className="text-xs mt-0.5">{attempt.terminationReason}</p>}
              {attempt.terminationTimestamp && <p className="text-xs text-amber-800 mt-0.5">Recorded at {formatDate(attempt.terminationTimestamp)}</p>}
            </div>
          </div>
        )}
      </Card>

      {showBandTable && (
        <Card className="p-5">
          <h3 className="font-serif text-lg font-semibold text-navy mb-1">Indicative Raw Score to Band Conversion</h3>
          <p className="text-xs text-muted mb-3">
            Standard IELTS Academic Reading conversion thresholds (out of 40).
            {(attempt.totalQuestions || 40) < 40 && ` Your ${attempt.totalQuestions}-question partial test band is scaled proportionally from this table.`}
            {' '}Actual IELTS conversions may vary slightly between test versions.
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
            {BAND_TABLE.map(([range, band]) => (
              <div key={range} className="rounded border border-navy/10 px-2.5 py-2 flex justify-between">
                <span className="text-muted">{range}</span>
                <span className="font-semibold text-navy">{band}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Detailed review */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-navy/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-navy">Detailed Answer Review</h2>
            <p className="text-xs text-muted mt-0.5">All {review.length} questions with your response, the correct answer and explanation.</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              ['all', `All (${review.length})`],
              ['correct', `Correct (${attempt.correctCount})`],
              ['incorrect', `Incorrect (${attempt.incorrectCount})`],
              ['unanswered', `Unanswered (${attempt.unansweredCount})`],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                  filter === key
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy/70 border-navy/15 hover:border-navy/40'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-navy/10">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-sm text-muted">No questions in this category.</div>
          ) : (
            filtered.map((r) => {
              const tone =
                r.status === 'correct'
                  ? { wrap: 'border-l-4 border-emerald-500', badge: 'green', label: 'Correct', icon: CheckCircle2 }
                  : r.status === 'incorrect'
                  ? { wrap: 'border-l-4 border-red-500', badge: 'red', label: 'Incorrect', icon: XCircle }
                  : { wrap: 'border-l-4 border-slate-300', badge: 'grey', label: 'Unanswered', icon: MinusCircle };
              const Icon = tone.icon;
              return (
                <div key={r.number} className={`px-6 py-4 ${tone.wrap}`}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-navy">Question {r.number}</span>
                      <Badge tone="navy">Passage {r.passageNumber}</Badge>
                      <Badge tone="gold">{r.type}</Badge>
                    </div>
                    <Badge tone={tone.badge}><Icon className="w-3 h-3" /> {tone.label}</Badge>
                  </div>
                  <div className="text-xs text-muted mb-2">{r.passageTitle}</div>
                  {r.groupInstruction && <p className="text-xs text-muted italic mb-1">{r.groupInstruction}</p>}
                  {r.groupContext && (
                    <div className="text-xs text-ink/80 bg-ivory/70 rounded border border-navy/10 px-3 py-2 whitespace-pre-wrap mb-2">
                      {r.groupContext}
                    </div>
                  )}
                  {r.prompt && <p className="text-sm text-ink font-medium mb-3 whitespace-pre-wrap">{r.prompt}</p>}
                  {r.options?.length > 0 && (
                    <p className="text-[11px] text-muted mb-3">
                      {r.options.map((o) => `${o.label}${o.text && o.text !== o.label ? `. ${o.text}` : ''}`).join('  ·  ')}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className={`rounded-md border px-3 py-2 ${
                      r.status === 'correct' ? 'border-emerald-200 bg-emerald-50/70' : r.status === 'incorrect' ? 'border-red-200 bg-red-50/70' : 'border-slate-200 bg-slate-50'
                    }`}>
                      <span className="font-semibold uppercase tracking-wide text-[10px] text-muted">Your answer</span>
                      <p className="font-semibold text-ink mt-0.5">{displayAnswer(r.studentAnswer)}</p>
                    </div>
                    <div className="rounded-md border border-emerald-200 bg-emerald-50/50 px-3 py-2">
                      <span className="font-semibold uppercase tracking-wide text-[10px] text-muted">Correct answer</span>
                      <p className="font-semibold text-emerald-800 mt-0.5">
                        {r.groupAnswerSet?.length > 1
                          ? `${r.groupAnswerSet.join(' & ')} (across the paired boxes, in either order)`
                          : r.correctAnswer.join(' or ')}
                      </p>
                      {r.acceptedAnswers?.length > 0 && (
                        <p className="text-[11px] text-emerald-700/80 mt-0.5">Also accepted: {r.acceptedAnswers.join(', ')}</p>
                      )}
                    </div>
                  </div>
                  {r.explanation && (
                    <p className="text-xs text-muted mt-2.5"><span className="font-semibold text-navy">Explanation: </span>{r.explanation}</p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
