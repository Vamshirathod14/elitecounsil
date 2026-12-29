/**
 * Reset the portal to a clean state with only the admin account (plus one
 * student login for testing) and upload Cambridge IELTS 14 Test 1,
 * Reading Passage 1 ("The Importance of Children's Play"), Questions 1–13.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import ReadingTest from './models/ReadingTest.js';
import Passage from './models/Passage.js';
import Question from './models/Question.js';
import AnswerKey from './models/AnswerKey.js';
import ExamAttempt from './models/ExamAttempt.js';
import StudentResponse from './models/StudentResponse.js';
import { replaceTestContent } from './lib/testBuilder.js';
import { PASSAGE_1, QUESTIONS_1_13 } from './data/cambridge14-test1.js';

export async function resetPortal() {
  await Promise.all([
    StudentResponse.deleteMany({}),
    ExamAttempt.deleteMany({}),
    AnswerKey.deleteMany({}),
    Question.deleteMany({}),
    Passage.deleteMany({}),
    ReadingTest.deleteMany({}),
    User.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Vamshi',
    email: 'vamshi@gmail.com',
    passwordHash: await User.hashPassword('vamshi123456'),
    role: 'admin',
  });
  await User.create({
    name: 'Aarav Sharma',
    email: 'student@elitecouncil.edu',
    passwordHash: await User.hashPassword('Student@2024'),
    role: 'student',
  });
  return admin;
}

export async function createPublishedTest(admin, { title, description, durationMinutes, passages, questions }) {
  const test = await ReadingTest.create({
    title, description, durationMinutes, status: 'draft', createdBy: admin._id,
  });
  await replaceTestContent(test._id, { passages, questions });
  test.status = 'published';
  test.publishedAt = new Date();
  await test.save();
  return test;
}

async function main() {
  await connectDB();
  const admin = await resetPortal();
  const test = await createPublishedTest(admin, {
    title: 'Cambridge IELTS 14 — Test 1 · Reading Passage 1',
    description: "The Importance of Children's Play · Questions 1–13 · 20 minutes. Choose ONE WORD ONLY for Questions 1–8; TRUE / FALSE / NOT GIVEN for Questions 9–13.",
    durationMinutes: 20,
    passages: [PASSAGE_1],
    questions: QUESTIONS_1_13,
  });
  console.log('Portal cleared. Admin + 1 student account remain.');
  console.log(`Published: ${test.title} (1 passage, ${QUESTIONS_1_13.length} questions, ${test.durationMinutes} min)`);
  await mongoose.disconnect();
}

if (process.argv[1]?.endsWith('seed-passage1.js')) {
  main().catch(async (err) => {
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
  });
}
