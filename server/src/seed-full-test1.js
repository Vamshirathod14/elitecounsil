/**
 * Reset the portal and upload the complete Cambridge IELTS 14 Test 1
 * Academic Reading exam: 3 passages, 40 questions, 60 minutes.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { createPublishedTest, resetPortal } from './seed-passage1.js';
import {
  PASSAGE_1, PASSAGE_2, PASSAGE_3,
  QUESTIONS_1_13, QUESTIONS_14_26, QUESTIONS_27_40,
} from './data/cambridge14-test1.js';

async function main() {
  await connectDB();
  const admin = await resetPortal();
  const questions = [...QUESTIONS_1_13, ...QUESTIONS_14_26, ...QUESTIONS_27_40];
  const test = await createPublishedTest(admin, {
    title: 'Cambridge IELTS 14 — Test 1 · Academic Reading',
    description: "Full-length IELTS Academic Reading test: The Importance of Children's Play, The growth of bike-sharing schemes around the world, and Motivational factors and the hospitality industry. 3 passages · 40 questions · 60 minutes.",
    durationMinutes: 60,
    passages: [PASSAGE_1, PASSAGE_2, PASSAGE_3],
    questions,
  });
  console.log('Portal cleared. Admin + 1 student account remain.');
  console.log(`Published: ${test.title} (3 passages, ${questions.length} questions, ${test.durationMinutes} min)`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
