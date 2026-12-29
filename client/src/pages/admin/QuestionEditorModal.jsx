import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FIXED_OPTIONS, MULTI_SELECT, QUESTION_TYPES, SINGLE_SELECT, answerFormatFor } from '../../lib/constants.js';
import { Modal } from '../../components/ui.jsx';

const uid = () => Math.random().toString(36).slice(2, 9);
const DEFAULT_OPTIONS = ['A', 'B', 'C', 'D'].map((label) => ({ label, text: '' }));

function blankItem(passageNumber, groupId) {
  return {
    _id: uid(),
    passageNumber,
    groupId,
    groupInstruction: '',
    groupContext: '',
    prompt: '',
    options: [],
    correctAnswers: [],
    acceptedAnswers: [],
    groupAnswerSet: [],
    caseSensitive: false,
    explanation: '',
  };
}

export default function QuestionEditorModal({
  open,
  onClose,
  onSave,
  passageNumber,
  initialQuestions = [],
}) {
  const editing = initialQuestions.length > 0;
  const [type, setType] = useState(QUESTION_TYPES[0]);
  const [instruction, setInstruction] = useState('');
  const [context, setContext] = useState('');
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [items, setItems] = useState([blankItem(passageNumber, '')]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editing) {
      const first = initialQuestions[0];
      setType(first.type);
      setInstruction(first.groupInstruction || '');
      setContext(first.groupContext || '');
      setOptions(
        FIXED_OPTIONS[first.type]
          ? FIXED_OPTIONS[first.type].map((label) => ({ label, text: label }))
          : first.options?.length
          ? first.options.map((o) => ({ ...o }))
          : DEFAULT_OPTIONS
      );
      setItems(
        initialQuestions.map((q) => ({
          _id: q._id || uid(),
          passageNumber,
          groupId: q.groupId || '',
          prompt: q.prompt || '',
          correctAnswers: q.correctAnswers ? [...q.correctAnswers] : [],
          acceptedAnswers: q.acceptedAnswers ? [...q.acceptedAnswers] : [],
          groupAnswerSet: q.groupAnswerSet ? [...q.groupAnswerSet] : [],
          caseSensitive: Boolean(q.caseSensitive),
          explanation: q.explanation || '',
        }))
      );
    } else {
      setType(QUESTION_TYPES[0]);
      setInstruction('');
      setContext('');
      setOptions(DEFAULT_OPTIONS);
      setItems([blankItem(passageNumber, '')]);
    }
  }, [open, editing, passageNumber]); // eslint-disable-line react-hooks/exhaustive-deps

  const format = answerFormatFor(type);
  const isTwoLetter = type === 'Multiple Choice (Two Letters)';
  const pickMultiple = format === 'multiple' || isTwoLetter;
  const isFixed = Boolean(FIXED_OPTIONS[type]);
  const activeOptions = isFixed
    ? FIXED_OPTIONS[type].map((label) => ({ label, text: label }))
    : options;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    if (FIXED_OPTIONS[nextType]) {
      setOptions(FIXED_OPTIONS[nextType].map((label) => ({ label, text: label })));
    } else if (SINGLE_SELECT.includes(nextType) || MULTI_SELECT.includes(nextType)) {
      if (options.length < 2) setOptions(DEFAULT_OPTIONS);
    }
    const nextFormat = answerFormatFor(nextType);
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        correctAnswers: nextFormat === 'multiple' && !Array.isArray(it.correctAnswers) ? [] : it.correctAnswers,
      }))
    );
  };

  const updateItem = (index, patch) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  };

  const toggleCorrect = (index, label) => {
    const item = items[index];
    if (pickMultiple) {
      const current = item.correctAnswers || [];
      updateItem(index, {
        correctAnswers: current.includes(label)
          ? current.filter((v) => v !== label)
          : [...current, label].sort(),
      });
    } else {
      updateItem(index, { correctAnswers: [label] });
    }
  };

  const addItem = () => setItems((prev) => [...prev, blankItem(passageNumber, '')]);
  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const save = () => {
    setError('');
    const groupId = items.length > 1 ? `grp-${uid()}` : initialQuestions[0]?.groupId || '';
    const pairSet = isTwoLetter
      ? [...new Set(items.flatMap((it) => (it.correctAnswers || []).map((v) => String(v).trim()).filter(Boolean)))].sort()
      : [];
    if (isTwoLetter && pairSet.length !== 2) {
      setError('Select exactly TWO correct letters across the paired boxes (in any order).');
      return;
    }
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      if (!it.prompt.trim() && !context.trim()) {
        setError(`Item ${i + 1}: enter a prompt or shared context.`);
        return;
      }
      if ((SINGLE_SELECT.includes(type) || MULTI_SELECT.includes(type)) && activeOptions.length < 2) {
        setError('Provide at least two answer options.');
        return;
      }
      if (!isTwoLetter && (!it.correctAnswers || it.correctAnswers.length === 0 || it.correctAnswers.every((v) => !String(v).trim()))) {
        setError(`Item ${i + 1}: define the correct answer.`);
        return;
      }
      if (format === 'single' && !isTwoLetter && it.correctAnswers.length !== 1) {
        setError(`Item ${i + 1}: choose exactly one correct answer.`);
        return;
      }
    }
    const saved = items.map((it) => ({
      _id: it._id,
      passageNumber,
      type,
      groupId: items.length > 1 ? groupId : it.groupId,
      groupInstruction: instruction.trim(),
      groupContext: context.trim(),
      prompt: it.prompt.trim(),
      options: SINGLE_SELECT.includes(type) || MULTI_SELECT.includes(type)
        ? activeOptions.map((o) => ({ label: o.label.trim(), text: o.text.trim() }))
        : [],
      correctAnswers: isTwoLetter ? pairSet : it.correctAnswers.map((v) => String(v).trim()),
      groupAnswerSet: isTwoLetter ? pairSet : [],
      acceptedAnswers: (it.acceptedAnswers || []).map((v) => String(v).trim()).filter(Boolean),
      caseSensitive: Boolean(it.caseSensitive),
      explanation: it.explanation.trim(),
    }));
    onSave(saved);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Edit Question${initialQuestions.length > 1 ? ' Group' : ''}` : 'Add Questions'}
      wide
      footer={
        <>
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save}>{editing ? 'Update' : 'Add'} Question{items.length > 1 ? 's' : ''}</button>
        </>
      }
    >
      {error && <div className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{error}</div>}

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="field-label">Question Type</label>
            <select className="field-input" value={type} onChange={(e) => handleTypeChange(e.target.value)}>
              {QUESTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Passage</label>
            <input className="field-input bg-ivory/60" value={`Passage ${passageNumber}`} readOnly />
          </div>
        </div>

        <div>
          <label className="field-label">Group Instructions (displayed above these questions)</label>
          <input
            className="field-input"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g. Do the following statements agree with the information in Passage 1? Write TRUE, FALSE or NOT GIVEN."
          />
        </div>

        <div>
          <label className="field-label">Shared Context / Options List (optional)</label>
          <textarea
            className="field-input"
            rows={3}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="For Matching Headings: list of headings (i–vi)&#10;For Summary/Note/Table/Flow-chart/Diagram Completion: the text containing numbered blanks"
          />
          <p className="text-[11px] text-muted mt-1">
            Shown once above the group. Use numbered blanks such as <code>18. __________</code> for completion tasks.
          </p>
        </div>

        {(SINGLE_SELECT.includes(type) || MULTI_SELECT.includes(type)) && (
          <div className="rounded-md border border-navy/10 bg-ivory/40 p-3">
            <div className="flex items-center justify-between mb-2">
              <label className="field-label mb-0">Answer Options</label>
              {!isFixed && (
                <button
                  type="button"
                  className="text-xs font-semibold text-navy inline-flex items-center gap-1 hover:text-gold-dark"
                  onClick={() => {
                    const nextLetter = String.fromCharCode(65 + activeOptions.length);
                    setOptions([...activeOptions, { label: nextLetter, text: '' }]);
                  }}
                >
                  <Plus className="w-3.5 h-3.5" /> Add option
                </button>
              )}
            </div>
            <div className="space-y-2">
              {activeOptions.map((opt, idx) => (
                <div key={opt.label + idx} className="flex items-center gap-2">
                  <input
                    className="field-input w-16 text-center font-semibold"
                    value={opt.label}
                    disabled={isFixed}
                    onChange={(e) =>
                      setOptions((prev) => prev.map((o, i) => (i === idx ? { ...o, label: e.target.value } : o)))
                    }
                  />
                  <input
                    className="field-input flex-1"
                    value={opt.text}
                    disabled={isFixed}
                    onChange={(e) =>
                      setOptions((prev) => prev.map((o, i) => (i === idx ? { ...o, text: e.target.value } : o)))
                    }
                    placeholder="Option text"
                  />
                  {!isFixed && activeOptions.length > 2 && (
                    <button
                      type="button"
                      className="text-red-600 p-1"
                      onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-navy/10 pt-3">
          <div>
            <h4 className="text-sm font-semibold text-navy">Questions in this group ({items.length})</h4>
            <p className="text-[11px] text-muted">Each item is worth 1 mark and becomes one numbered question.</p>
          </div>
          {!editing && (
            <button type="button" className="btn-outline py-1.5 text-xs" onClick={addItem}>
              <Plus className="w-3.5 h-3.5" /> Add another question
            </button>
          )}
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item._id} className="rounded-md border border-navy/15 p-3.5 bg-white">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wide text-navy">
                  {items.length > 1 ? `Item ${idx + 1}` : 'Question'}
                </span>
                {items.length > 1 && (
                  <button type="button" onClick={() => removeItem(idx)} className="text-xs text-red-700 inline-flex items-center gap-1">
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>
              <div className="space-y-3">
                <div>
                  <label className="field-label">Prompt / Statement / Blank Label</label>
                  <textarea
                    className="field-input"
                    rows={2}
                    value={item.prompt}
                    onChange={(e) => updateItem(idx, { prompt: e.target.value })}
                    placeholder={
                      format === 'text'
                        ? 'e.g. Blank 18 or complete the sentence with a blank'
                        : 'e.g. Statement to evaluate, or question text'
                    }
                  />
                </div>

                {format === 'text' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="field-label">Correct Answer</label>
                      <input
                        className="field-input"
                        value={item.correctAnswers[0] || ''}
                        onChange={(e) => updateItem(idx, { correctAnswers: e.target.value ? [e.target.value] : [] })}
                        placeholder="Primary answer"
                      />
                    </div>
                    <div>
                      <label className="field-label">Accepted Answers (comma separated)</label>
                      <input
                        className="field-input"
                        value={(item.acceptedAnswers || []).join(', ')}
                        onChange={(e) =>
                          updateItem(idx, {
                            acceptedAnswers: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                        placeholder="e.g. hemoglobin, haemoglobin"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="field-label">
                      Correct Answer{isTwoLetter ? 's (select the TWO letters for the pair, in any order)' : format === 'multiple' ? 's (select all correct)' : ''}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {activeOptions.map((opt) => {
                        const selected = (item.correctAnswers || []).includes(opt.label);
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => toggleCorrect(idx, opt.label)}
                            className={`px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors ${
                              selected
                                ? 'bg-navy text-white border-navy'
                                : 'bg-white text-navy border-navy/20 hover:border-navy/50'
                            }`}
                          >
                            {opt.label}{opt.text && opt.text !== opt.label ? ` — ${opt.text.slice(0, 42)}` : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-ink">
                    <input
                      type="checkbox"
                      checked={Boolean(item.caseSensitive)}
                      onChange={(e) => updateItem(idx, { caseSensitive: e.target.checked })}
                      className="accent-navy"
                    />
                    Case-sensitive answer
                  </label>
                </div>

                <div>
                  <label className="field-label">Explanation (shown in result review)</label>
                  <input
                    className="field-input"
                    value={item.explanation}
                    onChange={(e) => updateItem(idx, { explanation: e.target.value })}
                    placeholder="Reference to the passage and why this answer is correct"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}

