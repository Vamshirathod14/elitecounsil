export const QUESTION_TYPES = [
  'Multiple Choice (Single Answer)',
  'Multiple Choice (Multiple Answers)',
  'Multiple Choice (Two Letters)',
  'True / False / Not Given',
  'Yes / No / Not Given',
  'Matching Headings',
  'Matching Information',
  'Matching Features',
  'Matching Sentence Endings',
  'Sentence Completion',
  'Summary Completion',
  'Note Completion',
  'Table Completion',
  'Flow-chart Completion',
  'Diagram Labelling',
  'Short Answer Questions',
];

export const FIXED_OPTIONS = {
  'True / False / Not Given': ['TRUE', 'FALSE', 'NOT GIVEN'],
  'Yes / No / Not Given': ['YES', 'NO', 'NOT GIVEN'],
};

export const SINGLE_SELECT = [
  'Multiple Choice (Single Answer)',
  'Multiple Choice (Two Letters)',
  'True / False / Not Given',
  'Yes / No / Not Given',
  'Matching Headings',
  'Matching Information',
  'Matching Features',
  'Matching Sentence Endings',
];

export const MULTI_SELECT = ['Multiple Choice (Multiple Answers)'];

export const TEXT_INPUT = [
  'Sentence Completion',
  'Summary Completion',
  'Note Completion',
  'Table Completion',
  'Flow-chart Completion',
  'Diagram Labelling',
  'Short Answer Questions',
];

export function answerFormatFor(type) {
  if (MULTI_SELECT.includes(type)) return 'multiple';
  if (SINGLE_SELECT.includes(type)) return 'single';
  return 'text';
}

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function statusLabel(status) {
  return {
    completed: 'Completed',
    time_expired: 'Time Expired',
    terminated: 'Terminated',
    in_progress: 'In Progress',
    published: 'Published',
    draft: 'Draft',
  }[status] || status;
}

export const BAND_TABLE = [
  ['39–40', '9.0'], ['37–38', '8.5'], ['35–36', '8.0'], ['33–34', '7.5'],
  ['30–32', '7.0'], ['27–29', '6.5'], ['23–26', '6.0'], ['19–22', '5.5'],
  ['15–18', '5.0'], ['13–14', '4.5'], ['10–12', '4.0'], ['8–9', '3.5'],
  ['6–7', '3.0'], ['4–5', '2.5'], ['3', '2.0'], ['2', '1.5'], ['1', '1.0'], ['0', '0.0'],
];
