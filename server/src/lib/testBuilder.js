import Passage from '../models/Passage.js';
import Question from '../models/Question.js';
import AnswerKey from '../models/AnswerKey.js';
import ReadingTest from '../models/ReadingTest.js';
import {
  QUESTION_TYPES,
  FIXED_OPTION_TYPES,
  SINGLE_SELECT_TYPES,
  MULTI_SELECT_TYPES,
  answerFormatFor,
} from '../config/constants.js';

const cleanString = (v) => String(v ?? '').trim();

export function validateTestPayload(payload, { strict = false } = {}) {
  const errors = [];
  const passages = Array.isArray(payload.passages) ? payload.passages : [];
  const questions = Array.isArray(payload.questions) ? payload.questions : [];

  if (strict && passages.length === 0) errors.push('A published reading test must have at least 1 passage.');
  if (passages.length > 3) errors.push('A reading test cannot have more than 3 passages.');

  const seenNumbers = new Set();
  passages.forEach((p, idx) => {
    const num = Number(p.number || idx + 1);
    if (![1, 2, 3].includes(num)) errors.push(`Passage at position ${idx + 1} has an invalid passage number.`);
    if (seenNumbers.has(num)) errors.push(`Duplicate passage number ${num}.`);
    seenNumbers.add(num);
    if (strict || cleanString(p.title)) {
      if (!cleanString(p.title)) errors.push(`Passage ${num} requires a title.`);
    }
    const paras = Array.isArray(p.paragraphs) ? p.paragraphs.filter((x) => cleanString(x.text)) : [];
    if (strict && paras.length === 0) errors.push(`Passage ${num} requires passage text.`);
  });

  if (strict && questions.length === 0) {
    errors.push('A published reading test must have at least 1 question.');
  }
  if (questions.length > 40) errors.push('A reading test cannot have more than 40 questions.');

  questions.forEach((q, idx) => {
    const label = `Question at position ${idx + 1}`;
    if (!QUESTION_TYPES.includes(q.type)) {
      errors.push(`${label} has an unsupported question type.`);
      return;
    }
    const format = answerFormatFor(q.type);
    if (!cleanString(q.prompt) && !cleanString(q.groupContext)) {
      errors.push(`${label} requires a question prompt or shared context.`);
    }
    let options = Array.isArray(q.options)
      ? q.options.map((o) => ({ label: cleanString(o.label), text: cleanString(o.text) })).filter((o) => o.label)
      : [];
    if (FIXED_OPTION_TYPES[q.type]) options = FIXED_OPTION_TYPES[q.type].map((label) => ({ label, text: label }));
    const needsOptions = [...SINGLE_SELECT_TYPES, ...MULTI_SELECT_TYPES].includes(q.type);
    if (needsOptions && options.length < 2) errors.push(`${label} requires at least two options.`);

    const correct = Array.isArray(q.correctAnswers)
      ? q.correctAnswers.map(cleanString).filter(Boolean)
      : [];
    if (correct.length === 0) errors.push(`${label} requires a correct answer in the answer key.`);
    const groupAnswerSet = Array.isArray(q.groupAnswerSet)
      ? q.groupAnswerSet.map(cleanString).filter(Boolean)
      : [];
    const isTwoLetterPair = q.type === 'Multiple Choice (Two Letters)' || groupAnswerSet.length > 1;
    if (format === 'single' && correct.length !== 1 && !isTwoLetterPair) {
      errors.push(`${label} must define exactly one correct answer.`);
    }
    if (isTwoLetterPair && groupAnswerSet.length < 2) {
      errors.push(`${label} requires a shared answer set of at least two letters for its group.`);
    }
    if (needsOptions) {
      const labels = options.map((o) => o.label);
      for (const ans of [...correct, ...groupAnswerSet]) {
        if (!labels.includes(ans)) errors.push(`${label} correct answer "${ans}" is not one of its options.`);
      }
    }
    if (![1, 2, 3].includes(Number(q.passageNumber))) {
      errors.push(`${label} must belong to passage 1, 2 or 3.`);
    }
  });

  return { errors, valid: errors.length === 0 };
}

/**
 * Replaces all passage, question and answer-key documents belonging to a test.
 * Used by the admin builder for drafts and publications alike.
 */
export async function replaceTestContent(testId, payload) {
  const passagesIn = (payload.passages || []).map((p, i) => ({
    number: Number(p.number || i + 1),
    title: cleanString(p.title),
    paragraphs: (p.paragraphs || [])
      .map((para) => ({ label: cleanString(para.label), text: cleanString(para.text) }))
      .filter((para) => para.text),
  }));

  const questionsIn = (payload.questions || []).map((q) => ({
    passageNumber: Number(q.passageNumber),
    type: q.type,
    groupId: cleanString(q.groupId),
    groupInstruction: cleanString(q.groupInstruction),
    groupContext: cleanString(q.groupContext),
    prompt: cleanString(q.prompt),
    options: FIXED_OPTION_TYPES[q.type]
      ? FIXED_OPTION_TYPES[q.type].map((label) => ({ label, text: label }))
      : (q.options || [])
          .map((o) => ({ label: cleanString(o.label), text: cleanString(o.text) }))
          .filter((o) => o.label),
    caseSensitive: Boolean(q.caseSensitive),
    groupAnswerSet: (q.groupAnswerSet || []).map(cleanString).filter(Boolean),
    correctAnswers: (q.correctAnswers || []).map(cleanString).filter(Boolean),
    acceptedAnswers: (q.acceptedAnswers || []).map(cleanString).filter(Boolean),
    explanation: cleanString(q.explanation),
  }));

  // Delete old content
  const oldQuestions = await Question.find({ testId }).select('_id').lean();
  const oldQuestionIds = oldQuestions.map((q) => q._id);
  await AnswerKey.deleteMany({ testId });
  await Question.deleteMany({ testId });
  await Passage.deleteMany({ testId });

  // Create passages
  const passageDocs = await Passage.insertMany(
    passagesIn.map((p) => ({ ...p, testId }))
  );
  const passageByNumber = new Map(passageDocs.map((p) => [p.number, p]));

  // Number questions globally in passage order; preserve builder order within each passage.
  const numbered = [];
  for (let pNum = 1; pNum <= 3; pNum += 1) {
    const forPassage = questionsIn.filter((q) => q.passageNumber === pNum);
    forPassage.forEach((q, order) => {
      numbered.push({ ...q, passageNumber: pNum, order });
    });
  }
  numbered.forEach((q, idx) => {
    q.number = idx + 1;
  });

  const questionDocs = await Question.insertMany(
    numbered.map((q) => ({
      testId,
      passageId: passageByNumber.get(q.passageNumber)._id,
      passageNumber: q.passageNumber,
      number: q.number,
      order: q.order,
      type: q.type,
      answerFormat: answerFormatFor(q.type),
      marks: 1,
      groupId: q.groupId,
      groupInstruction: q.groupInstruction,
      groupContext: q.groupContext,
      prompt: q.prompt,
      options: q.options,
      caseSensitive: q.caseSensitive,
    }))
  );
  const questionByNumber = new Map(questionDocs.map((q) => [q.number, q]));

  const keyDocs = numbered.map((q) => ({
    testId,
    passageId: passageByNumber.get(q.passageNumber)._id,
    questionId: questionByNumber.get(q.number)._id,
    number: q.number,
    groupId: q.groupId,
    groupAnswerSet: q.groupAnswerSet,
    correctAnswers: q.correctAnswers,
    acceptedAnswers: q.acceptedAnswers,
    caseSensitive: q.caseSensitive,
    explanation: q.explanation,
  }));
  if (keyDocs.length) await AnswerKey.insertMany(keyDocs);

  // Remove obsolete answer-key references from older tests not needed here.
  await ReadingTest.findByIdAndUpdate(testId, {
    passageCount: passageDocs.length,
    questionCount: questionDocs.length,
  });

  return { passages: passageDocs, questions: questionDocs };
}

export async function loadBuilderPayload(testId) {
  const [test, passages, questions, keys] = await Promise.all([
    ReadingTest.findById(testId).lean(),
    Passage.find({ testId }).sort({ number: 1 }).lean(),
    Question.find({ testId }).sort({ number: 1 }).lean(),
    AnswerKey.find({ testId }).lean(),
  ]);
  if (!test) return null;
  const keyByQuestion = new Map(keys.map((k) => [String(k.questionId), k]));
  return {
    test,
    passages: passages.map((p) => ({
      number: p.number,
      title: p.title,
      paragraphs: p.paragraphs,
    })),
    questions: questions.map((q) => {
      const key = keyByQuestion.get(String(q._id));
      return {
        _id: String(q._id),
        passageNumber: q.passageNumber,
        number: q.number,
        type: q.type,
        groupId: q.groupId,
        groupInstruction: q.groupInstruction,
        groupContext: q.groupContext,
        prompt: q.prompt,
        options: q.options,
        caseSensitive: q.caseSensitive,
        correctAnswers: key?.correctAnswers || [],
        acceptedAnswers: key?.acceptedAnswers || [],
        groupAnswerSet: key?.groupAnswerSet || [],
        explanation: key?.explanation || '',
      };
    }),
  };
}

/** Student-safe content projection: answer keys, explanations and case sensitivity are never included. */
export function sanitizeQuestionsForStudent(questions) {
  return questions.map((q) => ({
    _id: String(q._id),
    number: q.number,
    passageNumber: q.passageNumber,
    type: q.type,
    answerFormat: q.answerFormat,
    marks: q.marks,
    groupId: q.groupId,
    groupInstruction: q.groupInstruction,
    groupContext: q.groupContext,
    prompt: q.prompt,
    options: q.options,
  }));
}
