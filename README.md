# The Elite Council of Experts — IELTS Academic Reading Examination Platform

A full-stack, functional demonstration of a computer-based **IELTS Academic Reading** examination platform for **The Elite Council of Experts – IELTS Online Institute** (*Global IELTS Excellence · Est. 2024*).

Version 1 includes **only the IELTS Academic Reading module**, with two role-separated portals: **Admin** and **Student**.

---

## Demo Credentials

| Portal | Name | Email | Password |
|---|---|---|---|
| **Admin** | Vamshi | `vamshi@gmail.com` | `vamshi123456` |
| **Student** | Aarav Sharma | `student@elitecouncil.edu` | `Student@2024` |

Both portals sign in with **email and password only**. Role-based access control is enforced on every API route: student tokens cannot access admin routes or answer keys.

---

## Quick Start

### Prerequisites
- **Node.js 18+** and npm
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or provide an Atlas `MONGO_URI` in `server/.env`)

### Setup
```bash
npm install                 # installs root concurrently helper
npm --prefix server install # backend dependencies
npm --prefix client install # frontend dependencies
npm run seed                # clears student data and loads full Cambridge IELTS 14 Test 1 Reading
npm run dev                 # starts API on :4000 and Vite app on :5173
```

Open **http://localhost:5173**.

Vite proxies `/api` to `http://localhost:4000`. To change the database or ports, create `server/.env` from `server/.env.example`:

```env
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/elite_ielts
JWT_SECRET=replace-with-a-long-random-secret
```

### Production-style build
```bash
npm run build
NODE_ENV=production npm start   # serves the API and client/dist from one Express service
```

### Deploy to Render.com
`render.yaml` defines a single **Web Service** that installs dependencies, builds the React client, and serves both the API and the UI on Render's assigned port.

1. Push this repository to GitHub and create a new **Blueprint** in Render selecting `render.yaml` (or create a Web Service manually with root directory `.` and the build/start commands from `render.yaml`).
2. Set `MONGO_URI` to your MongoDB Atlas connection string (e.g. `mongodb+srv://.../elite_ielts?retryWrites=true&w=majority`). `JWT_SECRET` is generated automatically by the blueprint.
3. Deploy, then run `npm run seed` against that Atlas database once to load the admin/student accounts and Cambridge IELTS 14 Test 1 content.
4. Open the Render service URL — `/api/health` reports the API status and `/` serves the portal.

If deploying the client separately on a static host, set `VITE_API_URL` to your Render backend URL (e.g. `https://elite-ielts-reading.onrender.com`); `client/src/lib/api.js` uses it when present.

### Automated End-to-End Verification
With the API running, execute the complete workflow test (admin creates & publishes a test → student starts, answers, submits → server evaluates → admin views result → plus tab-switch termination and time expiry checks):

```bash
npm --prefix server run test:workflow
```

---

## Technology Stack

- **Frontend:** React 18 + Vite + Tailwind CSS + React Router + Lucide icons
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT with role-based authorization (`admin`, `student`)
- **API:** REST

---

## Project Structure

```
ELITE/
├── client/
│   ├── public/elite-logo.png          # Uploaded institute seal
│   └── src/
│       ├── components/                # Brand, Layout, UI kit, QuestionRenderer, ResultReport
│       ├── context/AuthContext.jsx
│       ├── lib/                       # API client, question types, band table, formatters
│       └── pages/
│           ├── Login.jsx
│           ├── admin/                 # Dashboard, TestList, TestBuilder, QuestionEditorModal, Results, Students
│           └── student/               # Dashboard, ExamInstructions, Exam, Result, History
├── server/
│   └── src/
│       ├── config/                    # DB, question type constants & band table
│       ├── models/                    # User, ReadingTest, Passage, Question, AnswerKey, ExamAttempt, StudentResponse
│       ├── lib/                       # testBuilder (validation/sanitization), evaluate (server scoring)
│       ├── middleware/auth.js
│       ├── routes/                    # auth, admin, student
│       ├── seed.js                    # Demo accounts + sample 3-passage / 40-question test
│       └── index.js
└── server/scripts/workflow-test.mjs   # End-to-end API workflow verification
```

---

## Features

### Admin Portal
- Dashboard statistics: total students, total mock tests, completed examinations, average reading band.
- Create tests from scratch with title, description and duration (default 60 minutes).
- Passage editor: paste text and split into paragraphs, label paragraphs (A, B, C…), edit/reorder paragraphs for exactly 3 passages.
- Question builder supporting all **15 IELTS Academic Reading question types**:
  1. Multiple Choice (Single Answer)
  2. Multiple Choice (Multiple Answers)
  3. True / False / Not Given
  4. Yes / No / Not Given
  5. Matching Headings
  6. Matching Information
  7. Matching Features
  8. Matching Sentence Endings
  9. Sentence Completion
  10. Summary Completion
  11. Note Completion
  12. Table Completion
  13. Flow-chart Completion
  14. Diagram Labelling
  15. Short Answer Questions
- Add, edit, delete and reorder individual questions or grouped question sets with shared instructions/context.
- Dedicated **Answer Key & Marks** tab: correct answers, multiple accepted answers, case-sensitivity and explanations.
- Save as draft or **Validate & Publish** — publishing requires 1–3 passages (full IELTS mock: 3 passages / 40 questions), passage text, valid options and a defined answer key for every question.
- Student management (add student accounts), full results list and per-attempt detailed report viewer.

### Student Portal
- Dashboard with a featured examination card displaying the timer duration (e.g. `20:00`), passage/question counts and a **Start Exam** action — clicking the card starts the timer and examination immediately.
- Pre-examination instructions screen also available at `/student/start/:testId`.
- Resume link for an in-progress attempt; previous attempts, scores and bands in the history table.

### Computer-Based Examination Interface
- **Two independently scrollable panels** visible simultaneously on desktop with a **draggable divider**: left reading passage (with paragraph labels and select-to-highlight), right questions.
- Header: institute logo/name, test title, countdown timer, current passage indicator, answered progress and Submit button.
- Dynamic passage tabs (1–3) with answered/total indicators; answers are preserved when switching passages.
- Strict countdown persisted via a server-side `deadline`: cannot be paused or reset, survives page refresh, auto-submits at zero.
- Answer autosave (batch endpoint) plus pending-response flush on navigation and submission.
- **Demonstration anti-cheating:** Page Visibility API detects tab switching / minimising and immediately submits with status `Terminated`, termination reason and timestamp. A `beforeunload` warning guards accidental navigation. **Browser-based monitoring is not tamper-proof and is not a guaranteed proctoring solution.**
- Manual submission requires confirmation; time expiry and tab-switch violations auto-submit without confirmation.

### Evaluation & Results
- **Server-side evaluation only** — answer keys, accepted answers, case-sensitivity and explanations are never sent to the student exam API before submission.
- Submitted attempts are locked; duplicate submissions and response modifications are rejected (`409`).
- Standard indicative IELTS Academic Reading band conversion (39–40 → 9.0 … 0 → 0.0). Partial/single-passage practice tests are scaled proportionally to 40 questions before conversion.
- IELTS-style result report: student name, test, date, time used, correct/incorrect/unanswered counts, score out of total questions, band, status, and per-question review with student answer, correct answer, passage, status colour (green / red / grey) and explanation.
- Students can review current and previous attempts; admins can view every student's results and history.

---

## Demo Data (current)

`npm run seed` clears all student data (attempts, responses, results, old tests) and loads:
- Admin account `vamshi@gmail.com` / `vamshi123456` (name `Vamshi`) and one clean student login `student@elitecouncil.edu` / `Student@2024` (name `Aarav Sharma`).
- One **published** full-length test: **Cambridge IELTS 14 — Test 1 · Academic Reading**, 60 minutes, 3 passages, 40 questions:
  - Passage 1 (*The Importance of Children's Play*), Q1–13 (Note Completion, ONE WORD ONLY; TRUE / FALSE / NOT GIVEN)
  - Passage 2 (*The growth of bike-sharing schemes around the world*), Q14–26 (Matching Information; Multiple Choice with TWO letters; Summary Completion, ONE WORD ONLY)
  - Passage 3 (*Motivational factors and the hospitality industry*), Q27–40 (Matching Features; YES / NO / NOT GIVEN; Summary Completion, ONE WORD ONLY)
  - Official published answer keys and explanations for all 40 questions.

Re-running `npm run seed` restores this exact clean state. `npm --prefix server run seed:p1` loads Passage 1 only, `seed:p12` loads Passages 1–2, and `seed:demo` restores the original sample test with two evaluated demo attempts.

---

## Security Notes

- Passwords are hashed with bcrypt; JWTs are signed with `JWT_SECRET` (change this for any real deployment).
- All admin endpoints require `admin` role; all student endpoints require `student` role and verify attempt ownership.
- Sanitization strips answer keys from all student-facing exam responses.
- For a production deployment, add rate limiting, HTTPS, stronger session handling, tamper-resistant proctoring and automated test-version band calibration.
