/**
 * Reset the portal and upload Cambridge IELTS 14 Test 1 Reading
 * Passages 1 & 2 (Questions 1–26, 40 minutes).
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { createPublishedTest, resetPortal } from './seed-passage1.js';
import { PASSAGE_1, PASSAGE_2, QUESTIONS_1_13, QUESTIONS_14_26 } from './data/cambridge14-test1.js';

async function main() {
  await connectDB();
  const admin = await resetPortal();
  const questions = [...QUESTIONS_1_13, ...QUESTIONS_14_26];
  const test = await createPublishedTest(admin, {
    title: 'Cambridge IELTS 14 — Test 1 · Reading (Passages 1–2)',
    description: "The Importance of Children's Play & The growth of bike-sharing schemes around the world · Questions 1–26 · 40 minutes.",
    durationMinutes: 40,
    passages: [PASSAGE_1, PASSAGE_2],
    questions,
  });
  console.log('Portal cleared. Admin + 1 student account remain.');
  console.log(`Published: ${test.title} (2 passages, ${questions.length} questions, ${test.durationMinutes} min)`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
