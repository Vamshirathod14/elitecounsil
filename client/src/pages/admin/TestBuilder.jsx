import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ClipboardPaste,
  Edit3,
  Plus,
  Save,
  Trash2,
  Undo2,
  UploadCloud,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, Card, Loading, PageHeader } from '../../components/ui.jsx';
import QuestionEditorModal from './QuestionEditorModal.jsx';

const uid = () => Math.random().toString(36).slice(2, 9);
const emptyPassages = () =>
  [1, 2, 3].map((number) => ({
    number,
    title: '',
    paragraphs: [{ label: 'A', text: '' }],
  }));

function numberQuestions(questions) {
  const result = [];
  for (let p = 1; p <= 3; p += 1) {
    questions
      .filter((q) => Number(q.passageNumber) === p)
      .forEach((q, order) => result.push({ ...q, passageNumber: p, displayNumber: result.length + 1, order }));
  }
  return result;
}

export default function TestBuilder() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('passages');
  const [activePassage, setActivePassage] = useState(1);
  const [questionPassage, setQuestionPassage] = useState(1);
  const [meta, setMeta] = useState({ title: '', description: '', durationMinutes: 60, status: 'draft' });
  const [passages, setPassages] = useState(emptyPassages);
  const [questions, setQuestions] = useState([]);
  const [pasteText, setPasteText] = useState('');
  const [autoLabel, setAutoLabel] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingIds, setEditingIds] = useState(null);

  const readOnly = meta.status === 'published';
  const numbered = useMemo(() => numberQuestions(questions), [questions]);
  const passageStats = useMemo(
    () => [1, 2, 3].map((p) => numbered.filter((q) => q.passageNumber === p).length),
    [numbered]
  );

  useEffect(() => {
    let active = true;
    api(`/admin/tests/${id}`)
      .then((data) => {
        if (!active) return;
        setMeta({
          title: data.test.title,
          description: data.test.description,
          durationMinutes: data.test.durationMinutes,
          status: data.test.status,
        });
        const p = emptyPassages();
        data.passages.forEach((item) => {
          const idx = item.number - 1;
          if (idx >= 0 && idx < 3) p[idx] = item;
        });
        setPassages(p);
        setQuestions(data.questions);
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const updatePassage = (num, patch) => {
    setPassages((prev) => prev.map((p) => (p.number === num ? { ...p, ...patch } : p)));
  };

  const updateParagraph = (num, idx, patch) => {
    setPassages((prev) =>
      prev.map((p) =>
        p.number === num
          ? { ...p, paragraphs: p.paragraphs.map((para, i) => (i === idx ? { ...para, ...patch } : para)) }
          : p
      )
    );
  };

  const applyPaste = () => {
    const parts = pasteText
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    updatePassage(activePassage, {
      paragraphs: parts.map((text, i) => ({
        label: autoLabel ? String.fromCharCode(65 + i) : '',
        text,
      })),
    });
    setPasteText('');
    setNotice(`Passage ${activePassage} updated with ${parts.length} paragraph(s).`);
  };

  const save = async ({ silent = false } = {}) => {
    setSaving(true);
    setError('');
    setNotice('');
    setValidationErrors([]);
    try {
      const payload = {
        title: meta.title,
        description: meta.description,
        durationMinutes: Number(meta.durationMinutes) || 60,
        passages,
        questions: numbered.map(({ displayNumber, order, _id, ...rest }) => ({
          ...rest,
          passageNumber: rest.passageNumber,
        })),
      };
      const data = await api(`/admin/tests/${id}`, { method: 'PUT', body: payload });
      setQuestions(data.questions);
      if (!silent) setNotice('Draft saved successfully.');
      return true;
    } catch (e) {
      setError(e.message);
      if (Array.isArray(e.details)) setValidationErrors(e.details);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const publish = async () => {
    const ok = await save({ silent: true });
    if (!ok) return;
    setError('');
    setValidationErrors([]);
    try {
      const data = await api(`/admin/tests/${id}/publish`, { method: 'POST' });
      setMeta((prev) => ({ ...prev, status: 'published' }));
      setNotice(data.message);
    } catch (e) {
      setError(e.message);
      if (Array.isArray(e.details)) setValidationErrors(e.details);
    }
  };

  const unpublish = async () => {
    setError('');
    try {
      const data = await api(`/admin/tests/${id}/unpublish`, { method: 'POST' });
      setMeta((prev) => ({ ...prev, status: data.test.status }));
      setNotice('Test reverted to draft. You may now edit its content.');
    } catch (e) {
      setError(e.message);
    }
  };

  const openAdd = (passageNum) => {
    setEditingIds(null);
    setQuestionPassage(passageNum);
    setEditorOpen(true);
  };
  const openEdit = (q) => {
    const groupIds = numbered
      .filter((x) => x.groupId && x.groupId === q.groupId)
      .map((x) => x._id);
    setEditingIds(groupIds.length > 1 ? groupIds : [q._id]);
    setQuestionPassage(q.passageNumber);
    setEditorOpen(true);
  };

  const handleEditorSave = (savedItems) => {
    if (editingIds) {
      const removeIds = new Set(editingIds);
      setQuestions((prev) => [
        ...prev.filter((q) => !removeIds.has(q._id)),
        ...savedItems.map((item) => ({ ...item, _id: item._id || uid() })),
      ]);
    } else {
      setQuestions((prev) => [...prev, ...savedItems.map((item) => ({ ...item, _id: item._id || uid() }))]);
    }
    setNotice(`${savedItems.length} question(s) added to the builder. Save draft to persist.`);
  };

  const deleteQuestion = (q) => {
    if (!window.confirm(`Delete question ${q.displayNumber}?`)) return;
    setQuestions((prev) => prev.filter((x) => x._id !== q._id));
  };

  const reorder = (q, direction) => {
    const inPassage = numbered.filter((x) => x.passageNumber === q.passageNumber);
    const idx = inPassage.findIndex((x) => x._id === q._id);
    const target = idx + direction;
    if (target < 0 || target >= inPassage.length) return;
    const swap = inPassage[target];
    // Swap their positions in the builder array so passage order updates cleanly.
    setQuestions((prev) => {
      const copy = [...prev];
      const a = copy.findIndex((x) => x._id === q._id);
      const b = copy.findIndex((x) => x._id === swap._id);
      if (a < 0 || b < 0) return prev;
      [copy[a], copy[b]] = [copy[b], copy[a]];
      return copy;
    });
  };

  const initialEditingQuestions = editingIds
    ? numbered.filter((q) => editingIds.includes(q._id))
    : [];

  if (loading) return <Loading label="Loading test builder…" />;

  const tabs = [
    { key: 'details', label: 'Test Details' },
    { key: 'passages', label: `Passages (${passages.filter((p) => p.paragraphs.some((x) => x.text.trim())).length}/3)` },
    { key: 'questions', label: `Questions (${numbered.length}/40)` },
    { key: 'answers', label: 'Answer Key & Marks' },
  ];

  return (
    <div>
      <Link to="/admin/tests" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-navy mb-3">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to tests
      </Link>
      <PageHeader
        title={meta.title || 'Untitled Reading Test'}
        subtitle="Configure passages, IELTS question types and secure answer keys."
        actions={
          <>
            <Badge tone={readOnly ? 'green' : 'grey'}>{readOnly ? 'Published' : 'Draft'}</Badge>
            {readOnly ? (
              <button className="btn-outline" onClick={unpublish}><Undo2 className="w-4 h-4" /> Unpublish to Edit</button>
            ) : (
              <>
                <button className="btn-outline" onClick={() => save()} disabled={saving}>
                  <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Draft'}
                </button>
                <button className="btn-gold" onClick={publish} disabled={saving}>
                  <UploadCloud className="w-4 h-4" /> Validate & Publish
                </button>
              </>
            )}
          </>
        }
      />

      {error && <Alert className="mb-4" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert type="success" className="mb-4" onClose={() => setNotice('')}>{notice}</Alert>}
      {validationErrors.length > 0 && (
        <Alert type="warning" className="mb-4">
          <p className="font-semibold mb-1">{validationErrors.length} validation issue(s) found:</p>
          <ul className="list-disc pl-5 space-y-0.5 text-xs max-h-40 overflow-y-auto">
            {validationErrors.slice(0, 25).map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </Alert>
      )}
      {readOnly && (
        <Alert type="info" className="mb-4">
          This test is published and visible to students. Unpublish it to modify content (active examinations must finish first).
        </Alert>
      )}

      <div className="flex flex-wrap gap-2 mb-5 border-b border-navy/10 pb-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
              tab === t.key ? 'bg-navy text-white' : 'text-navy/70 hover:bg-navy/5'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TEST DETAILS */}
      {tab === 'details' && (
        <Card className="p-6 max-w-3xl space-y-4">
          <div>
            <label className="field-label">Test Title</label>
            <input className="field-input" disabled={readOnly} value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Description</label>
            <textarea className="field-input" rows={4} disabled={readOnly} value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} />
          </div>
          <div className="max-w-xs">
            <label className="field-label">Examination Duration (minutes)</label>
            <input type="number" min={1} max={180} className="field-input" disabled={readOnly} value={meta.durationMinutes} onChange={(e) => setMeta({ ...meta, durationMinutes: Number(e.target.value) })} />
          </div>
          <p className="text-xs text-muted">
            A published test requires 1–3 passages (full IELTS mock: 3 passages / 40 questions), passage text, two options per selection question and a defined correct answer for every question.
          </p>
        </Card>
      )}

      {/* PASSAGES */}
      {tab === 'passages' && (
        <div>
          <div className="flex flex-wrap gap-2 mb-4">
            {[1, 2, 3].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setActivePassage(num)}
                className={`px-4 py-2 rounded-md border text-sm font-semibold ${
                  activePassage === num
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy border-navy/15 hover:border-navy/40'
                }`}
              >
                Passage {num}
                {passages[num - 1].paragraphs.some((x) => x.text.trim()) && (
                  <CheckCircle2 className="w-3.5 h-3.5 inline ml-1.5 text-gold-light" />
                )}
              </button>
            ))}
          </div>

          <Card className="p-6 space-y-5">
            <div>
              <label className="field-label">Passage {activePassage} Title</label>
              <input
                className="field-input"
                disabled={readOnly}
                value={passages[activePassage - 1].title}
                onChange={(e) => updatePassage(activePassage, { title: e.target.value })}
                placeholder="e.g. The Rise of Urban Vertical Farming"
              />
            </div>

            {!readOnly && (
              <div className="rounded-md border border-gold/30 bg-ivory/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-navy mb-2">
                  <ClipboardPaste className="w-4 h-4 text-gold-dark" /> Paste Passage Text
                </div>
                <textarea
                  className="field-input"
                  rows={6}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste the complete reading passage here. Separate paragraphs with a blank line."
                />
                <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                  <label className="inline-flex items-center gap-2 text-xs text-ink">
                    <input type="checkbox" checked={autoLabel} onChange={(e) => setAutoLabel(e.target.checked)} className="accent-navy" />
                    Label paragraphs automatically (A, B, C…)
                  </label>
                  <button type="button" className="btn-primary py-1.5 text-xs" onClick={applyPaste} disabled={!pasteText.trim()}>
                    Split into Paragraphs
                  </button>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="field-label mb-0">Paragraphs ({passages[activePassage - 1].paragraphs.length})</label>
                {!readOnly && (
                  <button
                    type="button"
                    className="text-xs font-semibold text-navy inline-flex items-center gap-1 hover:text-gold-dark"
                    onClick={() =>
                      updatePassage(activePassage, {
                        paragraphs: [
                          ...passages[activePassage - 1].paragraphs,
                          {
                            label: String.fromCharCode(65 + passages[activePassage - 1].paragraphs.length),
                            text: '',
                          },
                        ],
                      })
                    }
                  >
                    <Plus className="w-3.5 h-3.5" /> Add paragraph
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {passages[activePassage - 1].paragraphs.map((para, idx) => (
                  <div key={idx} className="border border-navy/10 rounded-md p-3.5 bg-white">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-semibold text-muted">Paragraph {idx + 1}</span>
                      <input
                        className="field-input w-16 text-center font-semibold py-1"
                        value={para.label}
                        disabled={readOnly}
                        placeholder="A"
                        onChange={(e) => updateParagraph(activePassage, idx, { label: e.target.value })}
                      />
                      {!readOnly && passages[activePassage - 1].paragraphs.length > 1 && (
                        <button
                          type="button"
                          className="ml-auto text-red-600 p-1"
                          onClick={() =>
                            updatePassage(activePassage, {
                              paragraphs: passages[activePassage - 1].paragraphs.filter((_, i) => i !== idx),
                            })
                          }
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <textarea
                      className="field-input leading-relaxed"
                      rows={5}
                      disabled={readOnly}
                      value={para.text}
                      onChange={(e) => updateParagraph(activePassage, idx, { text: e.target.value })}
                      placeholder="Enter paragraph text…"
                    />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* QUESTIONS */}
      {tab === 'questions' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setQuestionPassage(p)}
                  className={`px-4 py-2 rounded-md border text-sm font-semibold ${
                    questionPassage === p
                      ? 'bg-navy text-white border-navy'
                      : 'bg-white text-navy border-navy/15 hover:border-navy/40'
                  }`}
                >
                  Passage {p} · {passageStats[p - 1]} Qs
                </button>
              ))}
            </div>
            {!readOnly && (
              <button className="btn-primary" onClick={() => openAdd(questionPassage)}>
                <Plus className="w-4 h-4" /> Add Question(s)
              </button>
            )}
          </div>

          <div className="space-y-3">
            {numbered.filter((q) => q.passageNumber === questionPassage).length === 0 ? (
              <Card><div className="text-center py-10 text-sm text-muted">No questions added for Passage {questionPassage} yet.</div></Card>
            ) : (
              numbered.filter((q) => q.passageNumber === questionPassage).map((q) => (
                <Card key={q._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-md bg-navy text-white flex items-center justify-center text-sm font-bold shrink-0">
                      {q.displayNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <Badge tone="gold">{q.type}</Badge>
                        <span className="text-[11px] text-muted">1 mark</span>
                        {q.groupInstruction && <Badge tone="grey">Grouped</Badge>}
                      </div>
                      {q.groupContext && (
                        <div className="text-xs text-muted bg-ivory/70 border border-navy/10 rounded px-2.5 py-1.5 whitespace-pre-wrap mb-2 max-h-24 overflow-hidden">
                          {q.groupContext}
                        </div>
                      )}
                      <p className="text-sm font-medium text-ink">{q.prompt || '(No prompt)'}</p>
                      {q.options?.length > 0 && (
                        <p className="text-xs text-muted mt-1 truncate">
                          Options: {q.options.map((o) => `${o.label}${o.text && o.text !== o.label ? `. ${o.text}` : ''}`).join('  ·  ')}
                        </p>
                      )}
                      <p className="text-xs mt-2">
                        <span className="font-semibold text-navy">Answer key:</span>{' '}
                        <span className="font-mono text-emerald-700">{q.correctAnswers.join(', ') || 'MISSING'}</span>
                        {q.acceptedAnswers?.length > 0 && (
                          <span className="text-muted"> · accepted: {q.acceptedAnswers.join(', ')}</span>
                        )}
                      </p>
                    </div>
                    {!readOnly && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button className="btn-outline px-2 py-1.5" onClick={() => reorder(q, -1)} title="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                        <button className="btn-outline px-2 py-1.5" onClick={() => reorder(q, 1)} title="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                        <button className="btn-outline px-2 py-1.5" onClick={() => openEdit(q)} title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button className="btn-outline px-2 py-1.5 text-red-700 border-red-200 hover:bg-red-50" onClick={() => deleteQuestion(q)} title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* ANSWER KEY */}
      {tab === 'answers' && (
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-navy/10 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-semibold text-navy">Answer Key Management</h2>
              <p className="text-xs text-muted">
                Server-side secure keys. Enter multiple correct answers separated by commas for multiple-answer questions; additional acceptable wording goes in Accepted Answers.
              </p>
            </div>
            <Badge tone={numbered.length === 40 ? 'green' : 'amber'}>{numbered.length} / 40 questions</Badge>
          </div>
          {numbered.length === 0 ? (
            <div className="text-center py-10 text-sm text-muted">Add questions first to configure their answer keys.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-ivory/80 border-b border-navy/10 text-[10px] uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-3 py-2.5 text-left">#</th>
                    <th className="px-3 py-2.5 text-left">Type</th>
                    <th className="px-3 py-2.5 text-left">Correct Answer(s)</th>
                    <th className="px-3 py-2.5 text-left">Accepted Answers</th>
                    <th className="px-3 py-2.5 text-center">Case Sensitive</th>
                    <th className="px-3 py-2.5 text-center">Marks</th>
                    <th className="px-3 py-2.5 text-left">Explanation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/8">
                  {numbered.map((q) => {
                    const updateKey = (patch) =>
                      setQuestions((prev) => prev.map((item) => (item._id === q._id ? { ...item, ...patch } : item)));
                    return (
                      <tr key={q._id} className="align-top">
                        <td className="px-3 py-2 font-bold text-navy">{q.displayNumber}</td>
                        <td className="px-3 py-2 text-muted max-w-[160px]">{q.type}</td>
                        <td className="px-3 py-2">
                          <input
                            className="field-input py-1 px-2 w-36 font-mono"
                            disabled={readOnly}
                            value={(q.correctAnswers || []).join(', ')}
                            onChange={(e) => updateKey({ correctAnswers: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            className="field-input py-1 px-2 w-44"
                            disabled={readOnly}
                            value={(q.acceptedAnswers || []).join(', ')}
                            onChange={(e) => updateKey({ acceptedAnswers: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                            placeholder="Optional alternatives"
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            className="accent-navy"
                            disabled={readOnly}
                            checked={Boolean(q.caseSensitive)}
                            onChange={(e) => updateKey({ caseSensitive: e.target.checked })}
                          />
                        </td>
                        <td className="px-3 py-2 text-center font-semibold text-navy">1</td>
                        <td className="px-3 py-2">
                          <input
                            className="field-input py-1 px-2 min-w-[220px]"
                            disabled={readOnly}
                            value={q.explanation || ''}
                            onChange={(e) => updateKey({ explanation: e.target.value })}
                            placeholder="Optional explanation"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <QuestionEditorModal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleEditorSave}
        passageNumber={questionPassage}
        initialQuestions={initialEditingQuestions}
      />

      {!readOnly && (
        <div className="mt-6 flex items-center justify-between rounded-md border border-navy/10 bg-white px-5 py-3.5 text-xs text-muted">
          <div className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-gold-dark" />
            Changes remain local until you click <strong>Save Draft</strong> or <strong>Validate & Publish</strong>.
          </div>
          <button className="btn-primary py-1.5 text-xs" onClick={() => save()} disabled={saving}>
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
        </div>
      )}
    </div>
  );
}
