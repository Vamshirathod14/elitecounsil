import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Highlighter,
  RotateCcw,
  Send,
  ShieldAlert,
  Circle,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { BrandSeal } from '../../components/Brand.jsx';
import { Badge, Alert, Loading, Modal } from '../../components/ui.jsx';
import QuestionRenderer, { GroupHeader, isAnswered } from '../../components/QuestionRenderer.jsx';
import { formatTime } from '../../lib/constants.js';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightText(text, terms) {
  if (!terms || !terms.length) return text;
  const parts = [];
  let remaining = text;
  let key = 0;
  while (remaining.length) {
    let best = null;
    for (const term of terms) {
      if (!term) continue;
      const idx = remaining.toLowerCase().indexOf(term.toLowerCase());
      if (idx >= 0 && (!best || idx < best.idx)) best = { idx, term };
    }
    if (!best) {
      parts.push(remaining);
      break;
    }
    if (best.idx > 0) parts.push(remaining.slice(0, best.idx));
    parts.push(
      <mark key={key++} className="bg-gold/30 text-navy-dark rounded-sm px-0.5">
        {remaining.slice(best.idx, best.idx + best.term.length)}
      </mark>
    );
    remaining = remaining.slice(best.idx + best.term.length);
  }
  return parts;
}

export default function Exam() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePassage, setActivePassage] = useState(1);
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leftWidth, setLeftWidth] = useState(48);
  const [highlights, setHighlights] = useState({});
  const [savingAnswers, setSavingAnswers] = useState(false);

  const answersRef = useRef({});
  const pendingRef = useRef(new Map());
  const timersRef = useRef(new Map());
  const finishedRef = useRef(false);
  const splitRef = useRef(null);
  const passagePanelRef = useRef(null);

  const pendingList = useCallback(
    () => Array.from(pendingRef.current.entries()).map(([questionId, answer]) => ({ questionId, answer })),
    []
  );

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current.clear();
  };

  const flushPending = useCallback(
    async (snapshot = null) => {
      const items = snapshot || pendingList();
      if (!items.length || finishedRef.current) return;
      setSavingAnswers(true);
      const sentKeys = items.map((i) => i.questionId);
      sentKeys.forEach((k) => pendingRef.current.delete(k));
      try {
        await api(`/student/attempts/${attemptId}/responses`, {
          method: 'PUT',
          body: { responses: items },
        });
      } catch (e) {
        sentKeys.forEach((k) => {
          if (pendingRef.current.has(k) === false) {
            const original = items.find((i) => i.questionId === k);
            if (original) pendingRef.current.set(k, original.answer);
          }
        });
        if (e.code === 'TIME_EXPIRED' || e.code === 'ALREADY_SUBMITTED') {
          clearTimers();
          finishedRef.current = true;
          navigate(`/student/result/${attemptId}`, { replace: true });
        }
      } finally {
        setSavingAnswers(false);
      }
    },
    [attemptId, navigate, pendingList]
  );

  const finalize = useCallback(
    async (endpoint, body) => {
      if (finishedRef.current) return;
      clearTimers();
      const snapshot = pendingList();
      pendingRef.current.clear();
      finishedRef.current = true;
      setSubmitting(true);
      try {
        await api(`/student/attempts/${attemptId}/${endpoint}`, {
          method: 'POST',
          body: { ...body, pendingResponses: snapshot },
        });
        navigate(`/student/result/${attemptId}`, { replace: true });
      } catch (e) {
        finishedRef.current = false;
        setSubmitting(false);
        setError(e.message || 'Unable to submit your examination. Please try again.');
      }
    },
    [attemptId, navigate, pendingList]
  );

  // Load attempt state
  useEffect(() => {
    let active = true;
    api(`/student/attempts/${attemptId}`)
      .then((data) => {
        if (!active) return;
        setExam(data);
        setAnswers(data.responses || {});
        answersRef.current = data.responses || {};
      })
      .catch((e) => {
        if (!active) return;
        if (e.status === 409) {
          navigate(`/student/result/${attemptId}`, { replace: true });
        } else {
          setError(e.message);
        }
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      clearTimers();
    };
  }, [attemptId, navigate]);

  // Strict countdown against persisted server deadline
  useEffect(() => {
    if (!exam?.attempt?.deadline) return;
    const deadlineMs = new Date(exam.attempt.deadline).getTime();
    const tick = () => {
      const secs = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setRemaining(secs);
      if (secs <= 0 && !finishedRef.current) {
        flushPending(pendingList()).finally(() => finalize('submit', { reason: 'time_expired' }));
      }
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [exam?.attempt?.deadline, finalize, flushPending, pendingList]);

  // Visibility monitoring — demonstration anti-cheating
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !finishedRef.current) {
        finalize('violation', {
          reason: 'Browser tab switched, window minimised, or page lost focus during the examination.',
        });
      }
    };
    const onBeforeUnload = (e) => {
      if (!finishedRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [finalize]);

  // Draggable divider
  useEffect(() => {
    const onMove = (e) => {
      if (!splitRef.current.dragging) return;
      const rect = splitRef.current.container.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidth(Math.max(30, Math.min(68, pct)));
    };
    const onUp = () => {
      splitRef.current.dragging = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const changeAnswer = (question, value) => {
    if (finishedRef.current) return;
    setAnswers((prev) => ({ ...prev, [question._id]: value }));
    answersRef.current[question._id] = value;
    pendingRef.current.set(question._id, value);
    if (timersRef.current.has(question._id)) clearTimeout(timersRef.current.get(question._id));
    const timer = setTimeout(() => {
      timersRef.current.delete(question._id);
      const item = pendingRef.current.get(question._id);
      if (item !== undefined) flushPending([{ questionId: question._id, answer: item }]);
    }, 400);
    timersRef.current.set(question._id, timer);
  };

  const switchPassage = (num) => {
    flushPending();
    setActivePassage(num);
    passagePanelRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitConfirm = () => {
    setConfirmOpen(false);
    finalize('submit', { reason: 'manual' });
  };

  // Text selection highlighting within the passage panel
  const captureHighlight = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const text = sel.toString().trim().replace(/\s+/g, ' ');
    if (text.length < 4 || text.length > 350) return;
    const anchor = sel.anchorNode?.parentElement;
    if (!passagePanelRef.current?.contains(anchor)) return;
    const para = anchor?.closest('[data-paragraph]');
    const paraText = para?.getAttribute('data-paragraph') || '';
    if (!paraText.toLowerCase().includes(text.toLowerCase())) return;
    setHighlights((prev) => {
      const existing = prev[activePassage] || [];
      if (existing.some((h) => h.toLowerCase() === text.toLowerCase())) return prev;
      return { ...prev, [activePassage]: [...existing, text] };
    });
    sel.removeAllRanges();
  };

  const questions = useMemo(() => exam?.questions || [], [exam]);
  const passageQuestions = useMemo(
    () => questions.filter((q) => q.passageNumber === activePassage),
    [questions, activePassage]
  );
  const currentPassage = useMemo(
    () => exam?.passages?.find((p) => p.number === activePassage),
    [exam, activePassage]
  );
  const answeredCount = useMemo(
    () => questions.filter((q) => isAnswered(q, answers[q._id])).length,
    [questions, answers]
  );
  const passageNumbers = useMemo(
    () => (exam?.passages || []).map((p) => p.number),
    [exam]
  );
  const answeredByPassage = useMemo(() => {
    const out = {};
    passageNumbers.forEach((n) => { out[n] = [0, 0]; });
    questions.forEach((q) => {
      if (!out[q.passageNumber]) out[q.passageNumber] = [0, 0];
      out[q.passageNumber][1] += 1;
      if (isAnswered(q, answers[q._id])) out[q.passageNumber][0] += 1;
    });
    return out;
  }, [questions, answers, passageNumbers]);

  if (loading) return <Loading label="Preparing your examination…" />;
  if (error && !exam) return <div className="max-w-2xl mx-auto"><Alert>{error}</Alert></div>;

  const isUrgent = remaining !== null && remaining <= 300;

  return (
    <div className="fixed inset-0 flex flex-col bg-[#F4F5F7] z-40">
      {/* EXAMINATION HEADER */}
      <header className="bg-navy text-white border-b-2 border-gold shrink-0">
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandSeal size={40} />
            <div className="min-w-0">
              <div className="font-serif text-sm font-semibold uppercase tracking-wide truncate">
                The Elite Council of Experts
              </div>
              <div className="text-[10px] text-white/65 truncate">{exam.test.title}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="text-center hidden md:block">
              <div className="text-[9px] uppercase tracking-[0.16em] text-white/60">Passage</div>
              <div className="text-sm font-semibold">{activePassage} / {passageNumbers.length}</div>
            </div>
            <div className="text-center hidden md:block">
              <div className="text-[9px] uppercase tracking-[0.16em] text-white/60">Answered</div>
              <div className="text-sm font-semibold">{answeredCount} / {questions.length}</div>
            </div>
            <div
              className={`flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-lg font-bold tabular-nums ${
                isUrgent
                  ? 'border-red-400 bg-red-900/50 text-red-100'
                  : 'border-gold/50 bg-white/8 text-gold-light'
              }`}
              aria-label="Time remaining"
            >
              <Clock className="w-4 h-4" />
              {remaining === null ? '--:--' : formatTime(remaining)}
            </div>
            <button
              type="button"
              className="btn-gold py-2 px-3.5 text-xs"
              onClick={() => setConfirmOpen(true)}
              disabled={submitting}
            >
              <Send className="w-3.5 h-3.5" /> Submit
            </button>
          </div>
        </div>

        {/* Passage tabs */}
        <div className="px-4 flex items-end gap-1.5 border-t border-white/10 pt-1.5">
          {passageNumbers.map((num) => {
            const [done, total] = answeredByPassage[num];
            const active = activePassage === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => switchPassage(num)}
                className={`flex items-center gap-2 px-4 py-2 rounded-t-md text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#F4F5F7] text-navy'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                Passage {num}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active
                      ? 'bg-navy/10 text-navy'
                      : 'bg-white/10 text-white/80'
                  }`}
                >
                  {done}/{total}
                </span>
                {done === total && total > 0 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              </button>
            );
          })}
          <div className="ml-auto pb-2 text-[11px] text-white/60 hidden sm:flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-gold-light" />
            Tab switching terminates the examination
          </div>
        </div>
      </header>

      {error && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-xs text-red-800 flex items-center justify-between">
          <span>{error}</span>
          <button className="underline font-semibold" onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      {/* SPLIT PANELS */}
      <div
        ref={(el) => { splitRef.current = { ...(splitRef.current || {}), container: el }; }}
        className="flex-1 min-h-0 flex flex-col lg:grid"
        style={{ gridTemplateColumns: `minmax(0, ${leftWidth}%) 6px minmax(0, 1fr)` }}
      >
        {/* LEFT: READING PASSAGE */}
        <section
          ref={passagePanelRef}
          onMouseUp={captureHighlight}
          className="h-1/2 lg:h-full overflow-y-auto exam-scroll bg-white border-r border-navy/10"
          aria-label={`Reading Passage ${activePassage}`}
        >
          <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-navy/10 px-6 py-3 flex items-center justify-between gap-3 z-10">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                Reading Passage {activePassage}
              </div>
              <h2 className="font-serif text-lg font-semibold text-navy leading-snug">
                {currentPassage?.title}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setHighlights((prev) => ({ ...prev, [activePassage]: [] }))}
                className="btn-outline px-2.5 py-1.5 text-[11px]"
                title="Clear highlights on this passage"
              >
                <RotateCcw className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Clear marks</span>
              </button>
            </div>
          </div>

          <div className="px-6 lg:px-10 py-6 max-w-3xl passage-prose text-[15px] text-ink">
            <p className="text-[11px] text-muted mb-4 flex items-center gap-1.5">
              <Highlighter className="w-3.5 h-3.5 text-gold-dark" />
              Select text with your mouse to highlight key information.
            </p>
            {(currentPassage?.paragraphs || []).map((para, idx) => (
              <div key={idx} className="flex items-start gap-3">
                {para.label && (
                  <span className="mt-1 inline-flex items-center justify-center w-6 h-6 rounded-sm border border-gold/50 bg-ivory text-xs font-bold text-navy shrink-0">
                    {para.label}
                  </span>
                )}
                <p data-paragraph={para.text} className="flex-1">
                  {highlightText(para.text, highlights[activePassage] || [])}
                </p>
              </div>
            ))}
            {(!currentPassage?.paragraphs || currentPassage.paragraphs.length === 0) && (
              <p className="text-sm text-muted">Passage content is unavailable.</p>
            )}
          </div>
        </section>

        {/* DRAGGABLE DIVIDER */}
        <div
          className="hidden lg:block bg-navy/10 hover:bg-gold/60 cursor-col-resize transition-colors"
          onPointerDown={(e) => {
            splitRef.current.dragging = true;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            e.preventDefault();
          }}
          title="Drag to resize panels"
        />

        {/* RIGHT: QUESTIONS */}
        <section
          className="h-1/2 lg:h-full overflow-y-auto exam-scroll bg-[#F8F9FB] pb-10"
          aria-label={`Questions for Passage ${activePassage}`}
        >
          <div className="sticky top-0 bg-[#F8F9FB]/95 backdrop-blur border-b border-navy/10 px-5 py-3 flex items-center justify-between gap-2 z-10">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                Questions · Passage {activePassage}
              </div>
              <div className="text-xs text-muted">
                {answeredByPassage[activePassage][0]} of {answeredByPassage[activePassage][1]} answered
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-muted">
              {savingAnswers ? <span className="text-gold-dark font-medium">Saving…</span> : <span className="text-emerald-700">Answers saved</span>}
            </div>
          </div>

          <div className="px-4 sm:px-5 py-5 space-y-3 max-w-2xl">
            {passageQuestions.length === 0 ? (
              <div className="text-sm text-muted text-center py-10">No questions configured for this passage.</div>
            ) : (
              passageQuestions.map((q, idx) => {
                const prev = passageQuestions[idx - 1];
                const showGroupHeader = !prev || !q.groupId || prev.groupId !== q.groupId;
                const gapInContext =
                  Boolean(q.groupContext) &&
                  new RegExp(`\\b${q.number}[.)]\\s*_{2,}`).test(q.groupContext);
                // Questions whose blanks are already interactive inside the shared
                // notes/summary context are not duplicated as separate answer cards.
                if (gapInContext) {
                  return showGroupHeader ? (
                    <GroupHeader
                      key={q._id}
                      question={q}
                      groupQuestions={
                        q.groupId
                          ? passageQuestions.filter((item) => item.groupId === q.groupId)
                          : [q]
                      }
                      answers={answers}
                      onChange={changeAnswer}
                      disabled={submitting}
                    />
                  ) : null;
                }
                return (
                  <QuestionRenderer
                    key={q._id}
                    question={q}
                    answer={answers[q._id]}
                    onChange={(value) => changeAnswer(q, value)}
                    showGroupHeader={showGroupHeader}
                    groupQuestions={
                      showGroupHeader && q.groupId
                        ? passageQuestions.filter((item) => item.groupId === q.groupId)
                        : [q]
                    }
                    answers={answers}
                    onGroupChange={changeAnswer}
                    disabled={submitting}
                  />
                );
              })
            )}
            <div className="pt-4 flex items-center justify-between gap-3 border-t border-navy/10">
              <button
                type="button"
                className="btn-outline"
                disabled={activePassage === 1}
                onClick={() => switchPassage(activePassage - 1)}
              >
                Previous Passage
              </button>
              {passageNumbers.indexOf(activePassage) < passageNumbers.length - 1 ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => switchPassage(passageNumbers[passageNumbers.indexOf(activePassage) + 1])}
                >
                  Next Passage
                </button>
              ) : (
                <button type="button" className="btn-gold" onClick={() => setConfirmOpen(true)} disabled={submitting}>
                  <Send className="w-4 h-4" /> Submit Examination
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* SUBMIT CONFIRMATION */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Submit Examination?"
        footer={
          <>
            <button className="btn-outline" onClick={() => setConfirmOpen(false)}>Continue Working</button>
            <button className="btn-primary" onClick={handleSubmitConfirm} disabled={submitting}>
              {submitting ? 'Submitting…' : 'Yes, Submit Now'}
            </button>
          </>
        }
      >
        <p className="text-sm text-ink leading-relaxed">
          You have answered <strong>{answeredCount} of {questions.length}</strong> questions.
          {questions.length - answeredCount > 0 && (
            <span className="text-amber-800"> {questions.length - answeredCount} question(s) remain unanswered.</span>
          )}
        </p>
        <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
          Once submitted, your answers are locked and your IELTS Academic Reading band will be calculated. This action cannot be undone.
        </div>
      </Modal>

      {submitting && (
        <div className="fixed inset-0 z-50 bg-navy-dark/60 flex items-center justify-center">
          <div className="bg-white rounded-lg px-7 py-6 shadow-elevated text-center max-w-sm">
            <AlertTriangle className="w-7 h-7 text-gold-dark mx-auto mb-3" />
            <h3 className="font-serif text-xl font-semibold text-navy">Finalising Examination</h3>
            <p className="text-sm text-muted mt-1">Evaluating your responses and generating your result report…</p>
          </div>
        </div>
      )}
    </div>
  );
}
