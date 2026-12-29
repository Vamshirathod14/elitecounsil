import mongoose from 'mongoose';

const readingTestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    durationMinutes: { type: Number, default: 60, min: 1, max: 180 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    publishedAt: { type: Date, default: null },
    passageCount: { type: Number, default: 0 },
    questionCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('ReadingTest', readingTestSchema);
