import mongoose from 'mongoose';

const paragraphSchema = new mongoose.Schema(
  {
    label: { type: String, default: '' },
    text: { type: String, required: true },
  },
  { _id: false }
);

const passageSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'ReadingTest', required: true, index: true },
    number: { type: Number, required: true, enum: [1, 2, 3] },
    title: { type: String, required: true, trim: true },
    paragraphs: { type: [paragraphSchema], default: [] },
  },
  { timestamps: true }
);

passageSchema.index({ testId: 1, number: 1 }, { unique: true });

export default mongoose.model('Passage', passageSchema);
