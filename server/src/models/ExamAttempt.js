import mongoose from 'mongoose';

const examAttemptSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true },
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReadingTest', required: true, index: true },
    testTitle: { type: String, required: true },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'time_expired', 'terminated'],
      default: 'in_progress',
    },
    startedAt: { type: Date, required: true, default: Date.now },
    deadline: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
    timeUsedSeconds: { type: Number, default: 0 },
    terminationReason: { type: String, default: '' },
    terminationTimestamp: { type: Date, default: null },
    tabSwitchCount: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 40 },
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
    unansweredCount: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    band: { type: Number, default: 0 },
  },
  { timestamps: true }
);

examAttemptSchema.index({ studentId: 1, testId: 1, status: 1 });

export default mongoose.model('ExamAttempt', examAttemptSchema);
