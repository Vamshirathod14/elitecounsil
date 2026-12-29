import { Router } from 'express';
import mongoose from 'mongoose';
import ExamAttempt from '../models/ExamAttempt.js';
import ReadingTest from '../models/ReadingTest.js';
import Passage from '../models/Passage.js';
import Question from '../models/Question.js';
import StudentResponse from '../models/StudentResponse.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { sanitizeQuestionsForStudent } from '../lib/testBuilder.js';
import { evaluateAttempt } from '../lib/evaluate.js';
import { buildResultReport } from './admin.js';

const router = Router();
router.use(requireAuth, requireRole('student'));

function publicAttempt(attempt) {
  return {
    id: attempt._id,
    testId: attempt.testId,
    testTitle: attempt.testTitle,
    status: attempt.status,
    startedAt: attempt.startedAt,
    deadline: attempt.deadline,
    submittedAt: attempt.submittedAt,
    timeUsedSeconds: attempt.timeUsedSeconds,
    terminationReason: attempt.terminationReason,
    terminationTimestamp: attempt.terminationTimestamp,
    totalQuestions: attempt.totalQuestions,
    correctCount: attempt.correctCount,
    incorrectCount: attempt.incorrectCount,
    unansweredCount: attempt.unansweredCount,
    score: attempt.score,
    band: attempt.band,
  };
}

/** Atomically claims an in-progress attempt so duplicate submissions cannot occur. */
async function claimForSubmission(attemptId, studentId) {
  return ExamAttempt.findOneAndUpdate(
    { _id: attemptId, studentId, status: 'in_progress' },
    { $set: { status: 'completed' } },
    { new: true }
  );
}

async function persistPendingResponses(attempt, pendingResponses = []) {
  if (!Array.isArray(pendingResponses) || pendingResponses.length === 0) return;
  const questionIds = pendingResponses.map((r) => r.questionId).filter((id) => mongoose.isValidObjectId(id));
  if (!questionIds.length) return;
  const questions = await Question.find({ _id: { $in: questionIds }, testId: attempt.testId }).lean();
  const byId = new Map(questions.map((q) => [String(q._id), q]));
  for (const item of pendingResponses.slice(0, 60)) {
    const question = byId.get(String(item.questionId));
    if (!question) continue;
    const safeAnswer = question.answerFormat === 'multiple'
      ? Array.isArray(item.answer) ? item.answer.map(String) : []
      : String(item.answer ?? '');
    await StudentResponse.findOneAndUpdate(
      { attemptId: attempt._id, questionId: question._id },
      {
        $set: {
          passageId: question.passageId,
          number: question.number,
          answer: safeAnswer,
          answeredAt: new Date(),
          isCorrect: false,
        },
      },
      { upsert: true, new: true }
    );
  }
}

async function finalizeAttempt(attemptId, studentId, status, terminationInfo = {}) {
  const claimed = await claimForSubmission(attemptId, studentId);
  if (!claimed) return null;
  const questions = await Question.find({ testId: claimed.testId }).sort({ number: 1 }).lean();
  const evaluated = await evaluateAttempt(claimed, questions, status, terminationInfo);
  return evaluated;
}

async function loadExamState(attempt) {
  const [test, passages, questions, responses] = await Promise.all([
    ReadingTest.findById(attempt.testId).lean(),
    Passage.find({ testId: attempt.testId }).sort({ number: 1 }).lean(),
    Question.find({ testId: attempt.testId }).sort({ number: 1 }).lean(),
    StudentResponse.find({ attemptId: attempt._id }).lean(),
  ]);
  const answersByQuestion = {};
  for (const r of responses) {
    answersByQuestion[String(r.questionId)] = r.answer;
  }
  return {
    attempt: publicAttempt(attempt),
    test: { id: test._id, title: test.title, durationMinutes: test.durationMinutes },
    passages: passages.map((p) => ({
      number: p.number,
      title: p.title,
      paragraphs: p.paragraphs,
    })),
    questions: sanitizeQuestionsForStudent(questions),
    responses: answersByQuestion,
  };
}

router.get('/dashboard', async (req, res) => {
  try {
    const [tests, attempts] = await Promise.all([
      ReadingTest.find({ status: 'published' }).sort({ publishedAt: -1 }).lean(),
      ExamAttempt.find({ studentId: req.user._id }).sort({ startedAt: -1 }).lean(),
    ]);
    const activeAttempt = attempts.find((a) => a.status === 'in_progress') || null;
    const finished = attempts.filter((a) => a.status !== 'in_progress');
    const avgBand = finished.length
      ? Number((finished.reduce((sum, a) => sum + a.band, 0) / finished.length).toFixed(2))
      : 0;

    const enrichedTests = await Promise.all(
      tests.map(async (t) => {
        const [passageCount, questionCount] = await Promise.all([
          Passage.countDocuments({ testId: t._id }),
          Question.countDocuments({ testId: t._id }),
        ]);
        const myAttempts = finished.filter((a) => String(a.testId) === String(t._id));
        return {
          ...t,
          passageCount,
          questionCount,
          attemptsTaken: myAttempts.length,
          bestBand: myAttempts.length ? Math.max(...myAttempts.map((a) => a.band)) : null,
        };
      })
    );

    res.json({
      student: { name: req.user.name, email: req.user.email },
      tests: enrichedTests,
      attempts: finished.map(publicAttempt),
      activeAttempt: activeAttempt ? publicAttempt(activeAttempt) : null,
      stats: {
        testsAvailable: tests.length,
        attemptsCompleted: finished.length,
        averageBand: avgBand,
        bestBand: finished.length ? Math.max(...finished.map((a) => a.band)) : 0,
      },
    });
  } catch (err) {
    console.error('Student dashboard error:', err);
    res.status(500).json({ error: 'Unable to load dashboard.' });
  }
});

router.get('/tests/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test ID.' });
    const test = await ReadingTest.findOne({ _id: req.params.id, status: 'published' }).lean();
    if (!test) return res.status(404).json({ error: 'Test not available.' });
    const [passageCount, questionCount] = await Promise.all([
      Passage.countDocuments({ testId: test._id }),
      Question.countDocuments({ testId: test._id }),
    ]);
    res.json({
      test: {
        id: test._id,
        title: test.title,
        description: test.description,
        durationMinutes: test.durationMinutes,
        passageCount,
        questionCount,
        publishedAt: test.publishedAt,
      },
    });
  } catch (err) {
    console.error('Student test detail error:', err);
    res.status(500).json({ error: 'Unable to load test information.' });
  }
});

router.get('/attempts/active', async (req, res) => {
  try {
    const attempt = await ExamAttempt.findOne({ studentId: req.user._id, status: 'in_progress' }).sort({ startedAt: -1 });
    res.json({ attempt: attempt ? publicAttempt(attempt) : null });
  } catch (err) {
    console.error('Active attempt error:', err);
    res.status(500).json({ error: 'Unable to check active attempt.' });
  }
});

router.post('/attempts', async (req, res) => {
  try {
    const { testId } = req.body || {};
    if (!mongoose.isValidObjectId(testId)) return res.status(400).json({ error: 'Invalid test ID.' });
    const test = await ReadingTest.findOne({ _id: testId, status: 'published' });
    if (!test) return res.status(404).json({ error: 'Test not available.' });

    const existing = await ExamAttempt.findOne({ studentId: req.user._id, status: 'in_progress' });
    if (existing) {
      if (new Date() >= new Date(existing.deadline)) {
        await finalizeAttempt(existing._id, req.user._id, 'time_expired');
      } else {
        return res.status(409).json({
          error: 'You already have an examination in progress.',
          activeAttemptId: String(existing._id),
        });
      }
    }

    const startedAt = new Date();
    const deadline = new Date(startedAt.getTime() + (test.durationMinutes || 60) * 60 * 1000);
    const attempt = await ExamAttempt.create({
      studentId: req.user._id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      testId: test._id,
      testTitle: test.title,
      status: 'in_progress',
      startedAt,
      deadline,
      totalQuestions: await Question.countDocuments({ testId: test._id }),
    });
    res.status(201).json(await loadExamState(attempt));
  } catch (err) {
    console.error('Start attempt error:', err);
    res.status(500).json({ error: 'Unable to start examination.' });
  }
});

router.get('/attempts/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid attempt ID.' });
    const attempt = await ExamAttempt.findOne({ _id: req.params.id, studentId: req.user._id });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
    if (attempt.status !== 'in_progress') {
      return res.status(409).json({ error: 'This examination has already been submitted.', attempt: publicAttempt(attempt) });
    }
    if (new Date() >= new Date(attempt.deadline)) {
      await finalizeAttempt(attempt._id, req.user._id, 'time_expired');
      return res.status(409).json({ error: 'Examination time has expired.', attempt: publicAttempt(attempt) });
    }
    res.json(await loadExamState(attempt));
  } catch (err) {
    console.error('Load attempt error:', err);
    res.status(500).json({ error: 'Unable to load examination.' });
  }
});

router.put('/attempts/:id/response', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid attempt ID.' });
    const attempt = await ExamAttempt.findOne({ _id: req.params.id, studentId: req.user._id });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
    if (attempt.status !== 'in_progress') {
      return res.status(409).json({ error: 'Examination already submitted.', code: 'ALREADY_SUBMITTED' });
    }
    if (new Date() >= new Date(attempt.deadline)) {
      await finalizeAttempt(attempt._id, req.user._id, 'time_expired');
      return res.status(409).json({ error: 'Examination time has expired.', code: 'TIME_EXPIRED' });
    }
    const { questionId, answer } = req.body || {};
    if (!mongoose.isValidObjectId(questionId)) return res.status(400).json({ error: 'Invalid question ID.' });
    const question = await Question.findOne({
      _id: questionId,
      testId: attempt.testId,
    }).lean();
    if (!question) return res.status(404).json({ error: 'Question not found in this test.' });

    const safeAnswer = question.answerFormat === 'multiple'
      ? Array.isArray(answer) ? answer.map(String) : []
      : String(answer ?? '');

    await StudentResponse.findOneAndUpdate(
      { attemptId: attempt._id, questionId: question._id },
      {
        $set: {
          passageId: question.passageId,
          number: question.number,
          answer: safeAnswer,
          answeredAt: new Date(),
          isCorrect: false,
        },
      },
      { upsert: true, new: true }
    );
    res.json({ saved: true, questionId: String(question._id) });
  } catch (err) {
    console.error('Save response error:', err);
    res.status(500).json({ error: 'Unable to save answer.' });
  }
});

router.put('/attempts/:id/responses', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid attempt ID.' });
    const attempt = await ExamAttempt.findOne({ _id: req.params.id, studentId: req.user._id });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found.' });
    if (attempt.status !== 'in_progress') {
      return res.status(409).json({ error: 'Examination already submitted.', code: 'ALREADY_SUBMITTED' });
    }
    if (new Date() >= new Date(attempt.deadline)) {
      await finalizeAttempt(attempt._id, req.user._id, 'time_expired');
      return res.status(409).json({ error: 'Examination time has expired.', code: 'TIME_EXPIRED' });
    }
    await persistPendingResponses(attempt, req.body?.responses);
    res.json({ saved: true });
  } catch (err) {
    console.error('Batch save responses error:', err);
    res.status(500).json({ error: 'Unable to save answers.' });
  }
});

router.post('/attempts/:id/submit', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid attempt ID.' });
    const status = req.body?.reason === 'time_expired' ? 'time_expired' : 'completed';
    const existing = await ExamAttempt.findOne({ _id: req.params.id, studentId: req.user._id });
    if (!existing) return res.status(404).json({ error: 'Attempt not found.' });
    if (existing.status === 'in_progress') {
      await persistPendingResponses(existing, req.body?.pendingResponses);
    }
    const attempt = await finalizeAttempt(req.params.id, req.user._id, status);
    if (!attempt) return res.status(409).json({ error: 'This examination has already been submitted.' });
    res.json({ attempt: publicAttempt(attempt) });
  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ error: 'Unable to submit examination.' });
  }
});

router.post('/attempts/:id/violation', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid attempt ID.' });
    const current = await ExamAttempt.findOne({ _id: req.params.id, studentId: req.user._id });
    if (!current) return res.status(404).json({ error: 'Attempt not found.' });
    if (current.status !== 'in_progress') {
      return res.status(409).json({ error: 'This examination has already been submitted.' });
    }
    const reason = String(req.body?.reason || 'Browser tab switched or window minimised during examination.');
    await persistPendingResponses(current, req.body?.pendingResponses);
    const attempt = await finalizeAttempt(current._id, req.user._id, 'terminated', {
      terminationReason: reason,
      tabSwitchCount: (current.tabSwitchCount || 0) + 1,
    });
    if (!attempt) return res.status(409).json({ error: 'This examination has already been submitted.' });
    res.json({ attempt: publicAttempt(attempt) });
  } catch (err) {
    console.error('Violation error:', err);
    res.status(500).json({ error: 'Unable to record violation.' });
  }
});

router.get('/attempts/:id/result', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid attempt ID.' });
    const report = await buildResultReport(req.params.id);
    if (!report || String(report.attempt.studentId) !== String(req.user._id)) {
      return res.status(404).json({ error: 'Result not found.' });
    }
    if (report.attempt.status === 'in_progress') {
      return res.status(409).json({ error: 'Result is not available until submission.' });
    }
    res.json(report);
  } catch (err) {
    console.error('Result error:', err);
    res.status(500).json({ error: 'Unable to load result.' });
  }
});

export default router;
