import mongoose from 'mongoose';
import Question from '../src/models/Question.js';
import Passing from '../src/models/Passage.js';
import ExamAttempt from '../src/models/ExamAttempt.js';
import ReadingTest from '../src/models/ReadingTest.js';
import AnswerKey from '../src/models/AnswerKey.js';
import { buildSampleQuestions, PASSAGES } from '../src/seed.js';

const BASE = 'http://localhost:4000/api';
let passed = 0;
function assert(cond, label) {
  if (!cond) throw new Error(`FAILED: ${label}`);
  passed += 1;
  console.log(`  ✓ ${label}`);
}

async function req(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/elite_ielts');
  console.log('=== End-to-End Workflow Verification ===');

  // 1. Admin login
  const adminLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'vamshi@gmail.com', password: 'vamshi123456', portal: 'admin' },
  });
  assert(adminLogin.status === 200 && adminLogin.data.user.role === 'admin', 'Admin login succeeds');
  const adminToken = adminLogin.data.token;

  // Role protection
  const studentAttemptAdminApi = await req('/admin/tests', { token: (await req('/auth/login', {
    method: 'POST',
    body: { email: 'student@elitecouncil.edu', password: 'Student@2024', portal: 'student' },
  })).data.token });
  assert(studentAttemptAdminApi.status === 403, 'Student is denied access to admin APIs');

  // 2. Admin creates a brand-new test
  const created = await req('/admin/tests', {
    method: 'POST',
    token: adminToken,
    body: { title: 'E2E Verification Mock Test', description: 'Created end-to-end', durationMinutes: 60 },
  });
  assert(created.status === 201 && created.data.test.status === 'draft', 'Admin creates a new draft test');
  const testId = created.data.test._id;

  // 3. Publish validation blocks incomplete content
  const blocked = await req(`/admin/tests/${testId}/publish`, { method: 'POST', token: adminToken });
  assert(blocked.status === 400 && blocked.data.details.length > 0, 'Publish rejects test without passages or questions');

  // 4. Save 3 passages + 40 questions with answer keys
  const questions = buildSampleQuestions();
  const saved = await req(`/admin/tests/${testId}`, {
    method: 'PUT',
    token: adminToken,
    body: {
      title: 'E2E Verification Mock Test',
      description: 'Created end-to-end',
      durationMinutes: 60,
      passages: PASSAGES,
      questions,
    },
  });
  assert(saved.status === 200 && saved.data.questions.length === 40, 'Admin saves 3 passages and 40 questions');

  // 5. Publish
  const published = await req(`/admin/tests/${testId}/publish`, { method: 'POST', token: adminToken });
  assert(published.status === 200 && published.data.test.status === 'published', 'Admin publishes complete test');

  // 6. Student login + dashboard
  const studentLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'student@elitecouncil.edu', password: 'Student@2024', portal: 'student' },
  });
  assert(studentLogin.status === 200, 'Student login succeeds with email and password');
  const studentToken = studentLogin.data.token;

  const dash = await req('/student/dashboard', { token: studentToken });
  assert(dash.data.tests.some((t) => t._id === testId && t.questionCount === 40 && t.passageCount === 3),
    'Published test dynamically appears on student dashboard with 3 passages / 40 questions');

  // 7. Start attempt
  const started = await req('/student/attempts', { method: 'POST', token: studentToken, body: { testId } });
  assert(started.status === 201 && started.data.attempt.status === 'in_progress', 'Student starts examination');
  const attemptId = started.data.attempt.id;
  const examQuestions = started.data.questions;
  assert(examQuestions.length === 40, 'Examination serves 40 questions');
  assert(!JSON.stringify(started.data).includes('correctAnswers') && !JSON.stringify(started.data).includes('explanation'),
    'Answer keys and explanations are never exposed to student exam API');

  // Duplicate in-progress attempt prevented
  const duplicate = await req('/student/attempts', { method: 'POST', token: studentToken, body: { testId } });
  assert(duplicate.status === 409, 'Duplicate active examination is prevented');

  // 8. Answer all 40 questions across three passages
  const serverQuestions = await Question.find({ testId }).sort({ number: 1 }).lean();
  const keys = await AnswerKey.find({ testId }).lean();
  const keyByQ = new Map(keys.map((k) => [String(k.questionId), k]));
  const responses = serverQuestions.slice(0, 35).map((q, i) => {
    const key = keyByQ.get(String(q._id));
    const correct = q.answerFormat === 'multiple' ? key.correctAnswers : key.correctAnswers[0];
    // Make 3 deliberate errors to verify evaluation accuracy
    let answer = correct;
    if (i === 2 || i === 10 || i === 20) {
      if (q.answerFormat === 'text') answer = 'definitely incorrect response';
      else if (q.answerFormat === 'multiple') answer = ['A', 'E'];
      else {
        const valid = [...key.correctAnswers, ...(key.acceptedAnswers || [])];
        answer = ['TRUE', 'FALSE', 'NOT GIVEN', 'YES', 'NO', 'A', 'B', 'C', 'D', 'E', 'F', 'i', 'ii', 'iii', 'iv', 'v', 'vi']
          .find((v) => !valid.includes(v));
      }
    }
    return { questionId: String(q._id), answer };
  });
  const savedResp = await req(`/student/attempts/${attemptId}/responses`, {
    method: 'PUT', token: studentToken, body: { responses },
  });
  assert(savedResp.status === 200, 'Student answers are saved across passages');

  // 9. Manual submission
  const submitted = await req(`/student/attempts/${attemptId}/submit`, {
    method: 'POST', token: studentToken, body: { reason: 'manual' },
  });
  assert(submitted.status === 200 && submitted.data.attempt.status === 'completed', 'Manual submission succeeds');
  assert(submitted.data.attempt.score === 32 && submitted.data.attempt.band === 7.0,
    `Server-side evaluation & band conversion accurate (${submitted.data.attempt.score}/40 → Band ${submitted.data.attempt.band})`);

  // Prevent duplicate submission & modification
  const doubleSubmit = await req(`/student/attempts/${attemptId}/submit`, {
    method: 'POST', token: studentToken, body: { reason: 'manual' },
  });
  assert(doubleSubmit.status === 409, 'Duplicate submission prevented');
  const modify = await req(`/student/attempts/${attemptId}/response`, {
    method: 'PUT', token: studentToken,
    body: { questionId: String(serverQuestions[0]._id), answer: 'TRUE' },
  });
  assert(modify.status === 409, 'Submitted attempt responses are locked');

  // 10. Student result review
  const result = await req(`/student/attempts/${attemptId}/result`, { token: studentToken });
  assert(result.status === 200 && result.data.review.length === 40, 'Detailed 40-question review available');
  assert(result.data.review[2].status === 'incorrect' && result.data.review[0].status === 'correct',
    'Correct / incorrect indicators accurate');
  assert(result.data.review[39].status === 'unanswered' && result.data.review[39].explanation,
    'Unanswered questions and explanations reported');

  // 11. Admin views student result
  const adminResult = await req(`/admin/attempts/${attemptId}`, { token: adminToken });
  assert(adminResult.status === 200 && adminResult.data.attempt.score === 32, 'Admin can view every student result');

  // 12. Tab-switch termination
  const started2 = await req('/student/attempts', { method: 'POST', token: studentToken, body: { testId } });
  const attempt2 = started2.data.attempt.id;
  const violation = await req(`/student/attempts/${attempt2}/violation`, {
    method: 'POST', token: studentToken,
    body: { reason: 'Browser tab switched during examination.', pendingResponses: [{ questionId: String(serverQuestions[0]._id), answer: 'FALSE' }] },
  });
  assert(violation.data.attempt.status === 'terminated' && violation.data.attempt.terminationReason &&
    violation.data.attempt.terminationTimestamp, 'Tab-switch violation terminates attempt with reason & timestamp');

  // 13. Time expiry
  const started3 = await req('/student/attempts', { method: 'POST', token: studentToken, body: { testId } });
  const attempt3 = started3.data.attempt.id;
  await ExamAttempt.findByIdAndUpdate(attempt3, { deadline: new Date(Date.now() - 1000) });
  const expired = await req(`/student/attempts/${attempt3}/submit`, {
    method: 'POST', token: studentToken, body: { reason: 'time_expired' },
  });
  assert(expired.data.attempt.status === 'time_expired', 'Expired timer submits automatically as time_expired');

  // Cleanup E2E data so demo DB stays tidy
  await ExamAttempt.deleteMany({ testId });
  await ReadingTest.findByIdAndDelete(testId);
  await Question.deleteMany({ testId });
  await Passing.deleteMany({ testId });
  await AnswerKey.deleteMany({ testId });

  console.log(`\nAll ${passed} workflow checks passed.`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
