import AnswerKey from '../models/AnswerKey.js';
import StudentResponse from '../models/StudentResponse.js';
import { scoreToBand } from '../config/constants.js';

export function isEmptyAnswer(answer) {
  if (answer === undefined || answer === null) return true;
  if (Array.isArray(answer)) return answer.length === 0 || answer.every((v) => !String(v).trim());
  return !String(answer).trim();
}

export function normalizeAnswer(value, caseSensitive = false) {
  let text = String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.;!?]+$/, '')
    .trim();
  if (!caseSensitive) text = text.toLowerCase();
  return text;
}

export function isAnswerCorrect(question, key, answer) {
  if (!key || isEmptyAnswer(answer)) return false;
  const caseSensitive = Boolean(key.caseSensitive);
  const correct = (key.correctAnswers || []).map((v) => normalizeAnswer(v, caseSensitive));
  const accepted = (key.acceptedAnswers || []).map((v) => normalizeAnswer(v, caseSensitive));

  if (question.answerFormat === 'multiple') {
    if (!Array.isArray(answer)) return false;
    const submitted = answer.map((v) => normalizeAnswer(v, caseSensitive));
    const isValidSet = (expected) =>
      expected.length === submitted.length &&
      submitted.length > 0 &&
      expected.slice().sort().every((v, i) => v === submitted.slice().sort()[i]);
    return isValidSet(correct) || accepted.some((v) => isValidSet([v]));
  }

  if (Array.isArray(answer)) return false;
  const candidate = normalizeAnswer(answer, caseSensitive);
  if (!candidate) return false;
  return [...correct, ...accepted].includes(candidate);
}

/**
 * Server-side evaluation of an attempt. Persists StudentResponse documents and
 * updates the ExamAttempt with score, band and breakdown. Never trusts client results.
 */
export async function evaluateAttempt(attempt, questions, status, terminationInfo = {}) {
  const keys = await AnswerKey.find({ testId: attempt.testId }).lean();
  const keyByQuestion = new Map(keys.map((k) => [String(k.questionId), k]));
  const responses = await StudentResponse.find({ attemptId: attempt._id }).lean();
  const responseByQuestion = new Map(responses.map((r) => [String(r.questionId), r]));

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  for (const question of questions) {
    const response = responseByQuestion.get(String(question._id));
    const key = keyByQuestion.get(String(question._id));
    const answer = response ? response.answer : '';
    const correct = isAnswerCorrect(question, key, answer);
    const unanswered = isEmptyAnswer(answer);

    if (correct) correctCount += 1;
    else if (unanswered) unansweredCount += 1;
    else incorrectCount += 1;

    if (response) {
      await StudentResponse.updateOne({ _id: response._id }, { $set: { isCorrect: correct } });
    }
  }

  const score = correctCount;
  const band = scoreToBand(score, questions.length);
  const submittedAt = new Date();
  const timeUsedSeconds = Math.min(
    Math.round((submittedAt - new Date(attempt.startedAt)) / 1000),
    Math.round((new Date(attempt.deadline) - new Date(attempt.startedAt)) / 1000)
  );

  attempt.status = status;
  attempt.submittedAt = submittedAt;
  attempt.timeUsedSeconds = Math.max(0, timeUsedSeconds);
  attempt.correctCount = correctCount;
  attempt.incorrectCount = incorrectCount;
  attempt.unansweredCount = unansweredCount;
  attempt.totalQuestions = questions.length;
  attempt.score = score;
  attempt.band = band;
  if (terminationInfo.terminationReason) {
    attempt.terminationReason = terminationInfo.terminationReason;
    attempt.terminationTimestamp = submittedAt;
  }
  if (typeof terminationInfo.tabSwitchCount === 'number') {
    attempt.tabSwitchCount = terminationInfo.tabSwitchCount;
  }
  await attempt.save();
  return attempt;
}
