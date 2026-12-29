import mongoose from 'mongoose';

const studentResponseSchema = new mongoose.Schema(
  {
    attemptId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExamAttempt', required: true, index: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    passageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Passage', required: true },
    number: { type: Number, required: true },
    answer: { type: mongoose.Schema.Types.Mixed, default: '' },
    answeredAt: { type: Date, default: Date.now },
    isCorrect: { type: Boolean, default: false },
  },
  { timestamps: true }
);

studentResponseSchema.index({ attemptId: 1, questionId: 1 }, { unique: true });

export default mongoose.model('StudentResponse', studentResponseSchema);
