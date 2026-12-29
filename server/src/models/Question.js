import mongoose from 'mongoose';
import { QUESTION_TYPES, answerFormatFor } from '../config/constants.js';

const optionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    text: { type: String, default: '' },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReadingTest', required: true, index: true },
    passageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Passage', required: true, index: true },
    passageNumber: { type: Number, required: true, enum: [1, 2, 3] },
    number: { type: Number, required: true, min: 1, max: 40 },
    order: { type: Number, required: true },
    type: { type: String, required: true, enum: QUESTION_TYPES },
    answerFormat: { type: String, enum: ['single', 'multiple', 'text'], required: true },
    marks: { type: Number, default: 1, min: 1, max: 1 },
    groupId: { type: String, default: '' },
    groupInstruction: { type: String, default: '' },
    groupContext: { type: String, default: '' },
    prompt: { type: String, default: '' },
    options: { type: [optionSchema], default: [] },
    caseSensitive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

questionSchema.index({ testId: 1, number: 1 }, { unique: true });
questionSchema.pre('validate', function (next) {
  if (!this.answerFormat) this.answerFormat = answerFormatFor(this.type);
  next();
});

export default mongoose.model('Question', questionSchema);
