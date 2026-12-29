import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import ReadingTest from '../models/ReadingTest.js';
import Passage from '../models/Passage.js';
import Question from '../models/Question.js';
import AnswerKey from '../models/AnswerKey.js';
import ExamAttempt from '../models/ExamAttempt.js';
import StudentResponse from '../models/StudentResponse.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateTestPayload, replaceTestContent, loadBuilderPayload } from '../lib/testBuilder.js';
import { isEmptyAnswer } from '../lib/evaluate.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.get('/dashboard', async (_req, res) => {
  try {
    const [totalStudents, totalMockTests, completedAttempts, publishedTests] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      ReadingTest.countDocuments(),
      ExamAttempt.countDocuments({ status: { $ne: 'in_progress' } }),
      ReadingTest.countDocuments({ status: 'published' }),
    ]);
    const agg = await ExamAttempt.aggregate([
      { $match: { status: { $ne: 'in_progress' } } },
      { $group: { _id: null, avgBand: { $avg: '$band' }, avgScore: { $avg: '$score' } } },
    ]);
    const recentAttempts = await ExamAttempt.find({ status: { $ne: 'in_progress' } })
      .sort({ submittedAt: -1 })
      .limit(5)
      .lean();
    const tests = await ReadingTest.find().sort({ updatedAt: -1 }).limit(5).lean();
    res.json({
      stats: {
        totalStudents,
        totalMockTests,
        completedAttempts,
        averageBand: agg[0] ? Number(agg[0].avgBand.toFixed(2)) : 0,
        publishedTests,
      },
      recentAttempts,
      recentTests: tests,
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ error: 'Unable to load dashboard.' });
  }
});

router.get('/tests', async (_req, res) => {
  try {
    const tests = await ReadingTest.find().sort({ createdAt: -1 }).lean();
    const attemptCounts = await ExamAttempt.aggregate([
      { $group: { _id: '$testId', count: { $sum: 1 } } },
    ]);
    const map = new Map(attemptCounts.map((a) => [String(a._id), a.count]));
    res.json({
      tests: tests.map((t) => ({ ...t, attemptCount: map.get(String(t._id)) || 0 })),
    });
  } catch (err) {
    console.error('Admin tests error:', err);
    res.status(500).json({ error: 'Unable to load tests.' });
  }
});

router.post('/tests', async (req, res) => {
  try {
    const { title, description, durationMinutes } = req.body || {};
    if (!String(title || '').trim()) {
      return res.status(400).json({ error: 'A test title is required.' });
    }
    const test = await ReadingTest.create({
      title: String(title).trim(),
      description: String(description || '').trim(),
      durationMinutes: Number(durationMinutes) || 60,
      status: 'draft',
      createdBy: req.user._id,
    });
    res.status(201).json({ test });
  } catch (err) {
    console.error('Create test error:', err);
    res.status(500).json({ error: 'Unable to create test.' });
  }
});

router.get('/tests/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test ID.' });
    const payload = await loadBuilderPayload(req.params.id);
    if (!payload) return res.status(404).json({ error: 'Test not found.' });
    res.json(payload);
  } catch (err) {
    console.error('Load test error:', err);
    res.status(500).json({ error: 'Unable to load test.' });
  }
});

router.put('/tests/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test ID.' });
    const test = await ReadingTest.findById(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found.' });
    if (test.status === 'published') {
      return res.status(409).json({ error: 'Unpublish or duplicate a published test before editing its content.' });
    }
    const { title, description, durationMinutes, passages, questions } = req.body || {};
    const validation = validateTestPayload({ passages, questions }, { strict: false });
    if (!validation.valid) {
      return res.status(400).json({ error: 'Validation failed.', details: validation.errors });
    }
    if (title !== undefined) test.title = String(title).trim();
    if (description !== undefined) test.description = String(description).trim();
    if (durationMinutes !== undefined) test.durationMinutes = Number(durationMinutes) || 60;
    await test.save();
    await replaceTestContent(test._id, { passages: passages || [], questions: questions || [] });
    const payload = await loadBuilderPayload(test._id);
    res.json(payload);
  } catch (err) {
    console.error('Save test error:', err);
    res.status(500).json({ error: 'Unable to save test: ' + err.message });
  }
});

router.post('/tests/:id/publish', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test ID.' });
    const test = await ReadingTest.findById(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found.' });
    const payload = await loadBuilderPayload(test._id);
    const validation = validateTestPayload(payload, { strict: true });
    if (!validation.valid) {
      return res.status(400).json({
        error: 'This test cannot be published yet.',
        details: validation.errors,
      });
    }
    test.status = 'published';
    test.publishedAt = new Date();
    await test.save();
    res.json({ test, message: 'Test published successfully. It is now available to students.' });
  } catch (err) {
    console.error('Publish error:', err);
    res.status(500).json({ error: 'Unable to publish test.' });
  }
});

router.post('/tests/:id/unpublish', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test ID.' });
    const test = await ReadingTest.findById(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found.' });
    if (test.status === 'published') {
      const active = await ExamAttempt.countDocuments({ testId: test._id, status: 'in_progress' });
      if (active > 0) {
        return res.status(409).json({ error: `${active} student(s) currently have an active attempt on this test.` });
      }
      test.status = 'draft';
      await test.save();
    }
    res.json({ test });
  } catch (err) {
    console.error('Unpublish error:', err);
    res.status(500).json({ error: 'Unable to unpublish test.' });
  }
});

router.post('/tests/:id/duplicate', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test ID.' });
    const source = await loadBuilderPayload(req.params.id);
    if (!source) return res.status(404).json({ error: 'Test not found.' });
    const copy = await ReadingTest.create({
      title: `${source.test.title} (Copy)`,
      description: source.test.description,
      durationMinutes: source.test.durationMinutes,
      status: 'draft',
      createdBy: req.user._id,
    });
    await replaceTestContent(copy._id, { passages: source.passages, questions: source.questions });
    res.status(201).json({ test: copy });
  } catch (err) {
    console.error('Duplicate error:', err);
    res.status(500).json({ error: 'Unable to duplicate test.' });
  }
});

router.delete('/tests/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid test ID.' });
    const test = await ReadingTest.findById(req.params.id);
    if (!test) return res.status(404).json({ error: 'Test not found.' });
    if (test.status === 'published') {
      return res.status(409).json({ error: 'Unpublish this test before deleting it.' });
    }
    await Promise.all([
      AnswerKey.deleteMany({ testId: test._id }),
      Question.deleteMany({ testId: test._id }),
      Passage.deleteMany({ testId: test._id }),
    ]);
    await test.deleteOne();
    res.json({ message: 'Test deleted.' });
  } catch (err) {
    console.error('Delete test error:', err);
    res.status(500).json({ error: 'Unable to delete test.' });
  }
});

router.get('/students', async (_req, res) => {
  try {
    const students = await User.find({ role: 'student' }).sort({ name: 1 }).lean();
    const attempts = await ExamAttempt.find().lean();
    const byStudent = new Map();
    for (const a of attempts) {
      const key = String(a.studentId);
      const list = byStudent.get(key) || [];
      list.push(a);
      byStudent.set(key, list);
    }
    res.json({
      students: students.map((s) => {
        const list = byStudent.get(String(s._id)) || [];
        const finished = list.filter((a) => a.status !== 'in_progress');
        const avg = finished.length
          ? Number((finished.reduce((sum, a) => sum + a.band, 0) / finished.length).toFixed(2))
          : null;
        return {
          id: s._id,
          name: s.name,
          email: s.email,
          createdAt: s.createdAt,
          totalAttempts: finished.length,
          averageBand: avg,
        };
      }),
    });
  } catch (err) {
    console.error('Admin students error:', err);
    res.status(500).json({ error: 'Unable to load students.' });
  }
});

router.post('/students', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!String(name || '').trim() || !String(email || '').trim() || !String(password || '').trim()) {
      return res.status(400).json({ error: 'Name, email and password are required.' });
    }
    const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (exists) return res.status(409).json({ error: 'An account with this email already exists.' });
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash: await User.hashPassword(String(password)),
      role: 'student',
    });
    res.status(201).json({ student: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.error('Create student error:', err);
    res.status(500).json({ error: 'Unable to create student.' });
  }
});

router.get('/attempts', async (req, res) => {
  try {
    const filter = {};
    if (req.query.studentId && mongoose.isValidObjectId(req.query.studentId)) {
      filter.studentId = req.query.studentId;
    }
    if (req.query.testId && mongoose.isValidObjectId(req.query.testId)) {
      filter.testId = req.query.testId;
    }
    const attempts = await ExamAttempt.find(filter).sort({ startedAt: -1 }).lean();
    res.json({ attempts });
  } catch (err) {
    console.error('Admin attempts error:', err);
    res.status(500).json({ error: 'Unable to load attempts.' });
  }
});

export async function buildResultReport(attemptId) {
  const attempt = await ExamAttempt.findById(attemptId).lean();
  if (!attempt) return null;
  const [questions, passages, keys, responses] = await Promise.all([
    Question.find({ testId: attempt.testId }).sort({ number: 1 }).lean(),
    Passage.find({ testId: attempt.testId }).sort({ number: 1 }).lean(),
    AnswerKey.find({ testId: attempt.testId }).lean(),
    StudentResponse.find({ attemptId }).lean(),
  ]);
  const keyByQuestion = new Map(keys.map((k) => [String(k.questionId), k]));
  const responseByQuestion = new Map(responses.map((r) => [String(r.questionId), r]));
  const passageByNumber = new Map(passages.map((p) => [p.number, p]));

  return {
    attempt,
    review: questions.map((q) => {
      const key = keyByQuestion.get(String(q._id));
      const response = responseByQuestion.get(String(q._id));
      const answer = response ? response.answer : '';
      const status = isEmptyAnswer(answer)
        ? 'unanswered'
        : response?.isCorrect
        ? 'correct'
        : 'incorrect';
      return {
        number: q.number,
        passageNumber: q.passageNumber,
        passageTitle: passageByNumber.get(q.passageNumber)?.title || `Passage ${q.passageNumber}`,
        type: q.type,
        prompt: q.prompt,
        groupInstruction: q.groupInstruction,
        groupContext: q.groupContext,
        options: q.options,
        answerFormat: q.answerFormat,
        studentAnswer: answer,
        groupId: q.groupId || '',
        groupAnswerSet: key?.groupAnswerSet || [],
        correctAnswer: key?.correctAnswers || [],
        acceptedAnswers: key?.acceptedAnswers || [],
        explanation: key?.explanation || '',
        status,
      };
    }),
  };
}

router.get('/attempts/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid attempt ID.' });
    const report = await buildResultReport(req.params.id);
    if (!report) return res.status(404).json({ error: 'Attempt not found.' });
    if (report.attempt.status === 'in_progress') {
      return res.status(409).json({ error: 'This examination is still in progress.' });
    }
    res.json(report);
  } catch (err) {
    console.error('Admin attempt detail error:', err);
    res.status(500).json({ error: 'Unable to load attempt report.' });
  }
});

export default router;
