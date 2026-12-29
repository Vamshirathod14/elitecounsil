import mongoose from 'mongoose';

const answerKeySchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReadingTest', required: true, index: true },
    passageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Passage', required: true },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
      unique: true,
    },
    number: { type: Number, required: true },
    groupId: { type: String, default: '' },
    groupAnswerSet: { type: [String], default: [] },
    correctAnswers: { type: [String], required: true, default: [] },
    acceptedAnswers: { type: [String], default: [] },
    caseSensitive: { type: Boolean, default: false },
    explanation: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('AnswerKey', answerKeySchema);
