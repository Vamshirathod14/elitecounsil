import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

const NUMBERED_BLANK_RE = /(\b\d{1,2}\s*[.)]\s*)(_{2,})/g;

export function isAnswered(question, answer) {
  if (answer === undefined || answer === null) return false;
  if (question.answerFormat === 'multiple') return Array.isArray(answer) && answer.length > 0;
  return String(answer).trim().length > 0;
}

function BlankInput({ question, answer, onChange, disabled, compact = false }) {
  return (
    <input
      type="text"
      value={typeof answer === 'string' ? answer : ''}
      disabled={disabled}
      onChange={(e) => onChange(question, e.target.value)}
      aria-label={`Answer for question ${question.number}`}
      className={`inline-block align-baseline rounded border-b-2 border-gold bg-gold/5 text-center font-semibold text-navy focus:outline-none focus:border-navy focus:bg-white disabled:opacity-70 ${
        compact ? 'mx-1 min-w-[6.5rem] px-1.5 py-0 text-[13px]' : 'mx-1.5 min-w-[8rem] px-2 py-0.5 text-[14px]'
      }`}
      autoComplete="off"
      spellCheck={false}
    />
  );
}

function renderContextLine(line, questionsByNumber, answers, onChange, disabled) {
  const nodes = [];
  const re = new RegExp(NUMBERED_BLANK_RE.source, 'g');
  let lastIndex = 0;
  let match;
  while ((match = re.exec(line)) !== null) {
    nodes.push(line.slice(lastIndex, match.index));
    const num = Number(match[1].match(/\d+/)[0]);
    const question = questionsByNumber.get(num);
    nodes.push(
      <span key={`label-${match.index}`} className="font-semibold text-navy">
        {match[1]}
      </span>
    );
    if (question) {
      nodes.push(
        <BlankInput
          key={`gap-${match.index}`}
          question={question}
          answer={answers[question._id]}
          onChange={onChange}
          disabled={disabled}
          compact
        />
      );
    } else {
      nodes.push(match[2]);
    }
    lastIndex = re.lastIndex;
  }
  nodes.push(line.slice(lastIndex));
  return nodes;
}

export function GroupHeader({ question, groupQuestions = [], answers = {}, onChange, disabled = false }) {
  if (!question.groupInstruction && !question.groupContext) return null;
  const questionsByNumber = new Map(groupQuestions.map((q) => [q.number, q]));

  return (
    <div className="mb-3 rounded-md border border-gold/25 bg-ivory/70 px-3.5 py-3">
      {question.groupInstruction && (
        <p className="text-[12px] font-semibold text-navy leading-relaxed">{question.groupInstruction}</p>
      )}
      {question.groupContext && (
        <div className="mt-2 text-[13px] text-ink leading-[2.1] font-normal whitespace-pre-wrap">
          {question.groupContext.split('\n').map((line, i) => {
            const isCurrentBlank = new RegExp(`\\b${question.number}[.)]\\s*_{2,}`).test(line);
            return (
              <div
                key={i}
                className={
                  isCurrentBlank
                    ? '-mx-1.5 px-1.5 rounded bg-gold/15 border-l-2 border-gold font-medium'
                    : ''
                }
              >
                {renderContextLine(line, questionsByNumber, answers, onChange, disabled)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InlinePrompt({ prompt, question, answer, onChange, disabled, editable }) {
  if (!prompt) return null;
  const parts = prompt.split(/_{2,}/);
  if (parts.length === 1) {
    return (
      <p className="text-[14px] text-ink leading-relaxed font-medium mb-2 whitespace-pre-wrap">
        {prompt}
      </p>
    );
  }
  return (
    <p className="text-[14px] text-ink leading-[2] font-medium mb-2 whitespace-pre-wrap">
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 &&
            (editable ? (
              <BlankInput
                question={question}
                answer={answer}
                onChange={onChange}
                disabled={disabled}
              />
            ) : (
              <span className="inline-block min-w-[6.5rem] mx-1.5 px-2 py-0 rounded border-b-2 border-dashed border-gold bg-gold/10 text-center font-semibold text-navy">
                {typeof answer === 'string' && answer.trim() ? answer : '\u00a0'}
              </span>
            ))}
        </React.Fragment>
      ))}
    </p>
  );
}

export default function QuestionRenderer({
  question,
  answer,
  onChange,
  showGroupHeader = false,
  groupQuestions = [],
  answers = {},
  onGroupChange,
  disabled = false,
}) {
  const { answerFormat, options = [], type } = question;
  const answered = isAnswered(question, answer);
  const promptHasGap = /_{2,}/.test(question.prompt || '');

  const handleTextChange = (value) => onChange(value);

  const toggleMultiple = (label) => {
    const current = Array.isArray(answer) ? answer : [];
    const next = current.includes(label)
      ? current.filter((v) => v !== label)
      : [...current, label].sort();
    onChange(next);
  };

  return (
    <div className="rounded-md border border-navy/10 bg-white p-4">
      {showGroupHeader && (
        <GroupHeader
          question={question}
          groupQuestions={groupQuestions}
          answers={answers}
          onChange={onGroupChange || ((q, v) => onChange(v))}
          disabled={disabled}
        />
      )}
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex items-center gap-1.5 shrink-0 text-sm font-bold ${
            answered ? 'text-emerald-700' : 'text-navy'
          }`}
        >
          {answered ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4 text-navy/30" />}
          <span>{question.number}.</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-dark bg-gold/10 border border-gold/25 rounded px-1.5 py-0.5">
              {type}
            </span>
            <span className="text-[11px] text-muted">1 mark</span>
          </div>

          {answerFormat === 'text' ? (
            promptHasGap ? (
              <InlinePrompt
                prompt={question.prompt}
                question={question}
                answer={answer}
                onChange={onGroupChange || ((q, v) => onChange(v))}
                disabled={disabled}
                editable
              />
            ) : (
              <>
                {question.prompt && (
                  <p className="text-[14px] text-ink leading-relaxed font-medium mb-3 whitespace-pre-wrap">
                    {question.prompt}
                  </p>
                )}
                <input
                  type="text"
                  value={typeof answer === 'string' ? answer : ''}
                  disabled={disabled}
                  onChange={(e) => handleTextChange(e.target.value)}
                  placeholder="Type your answer here"
                  aria-label={`Answer for question ${question.number}`}
                  className="field-input max-w-sm"
                  autoComplete="off"
                />
              </>
            )
          ) : (
            <>
              {question.prompt && (
                <p className="text-[14px] text-ink leading-relaxed font-medium mb-3 whitespace-pre-wrap">
                  {question.prompt}
                </p>
              )}
              <div className="space-y-1.5">
                {options.map((opt) => {
                  const checked =
                    answerFormat === 'multiple'
                      ? Array.isArray(answer) && answer.includes(opt.label)
                      : answer === opt.label;
                  return (
                    <label
                      key={opt.label}
                      className={`flex items-start gap-2.5 rounded-md border px-3 py-2 text-[13px] cursor-pointer transition-colors ${
                        checked
                          ? 'border-navy/40 bg-navy/5 text-navy font-medium'
                          : 'border-navy/10 hover:border-navy/25 text-ink'
                      } ${disabled ? 'opacity-70 cursor-default' : ''}`}
                    >
                      <input
                        type={answerFormat === 'multiple' ? 'checkbox' : 'radio'}
                        name={`q-${question._id || question.number}`}
                        checked={checked}
                        disabled={disabled}
                        onChange={() =>
                          answerFormat === 'multiple' ? toggleMultiple(opt.label) : onChange(opt.label)
                        }
                        className="mt-0.5 accent-navy"
                      />
                      <span className="font-semibold shrink-0">{opt.label}.</span>
                      {opt.text && opt.text !== opt.label && (
                        <span className="leading-relaxed text-ink/90">{opt.text}</span>
                      )}
                    </label>
                  );
                })}
                {answerFormat === 'multiple' && (
                  <p className="text-[11px] text-muted pt-1">Select all that apply.</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
