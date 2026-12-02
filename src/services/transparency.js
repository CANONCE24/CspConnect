'use strict';
const { text, id, bounded, httpError } = require('../utils/validation');
const PROGRESS = ['Completed', 'In progress', 'Decision explained'];
function manilaDay(now = new Date()) { return new Date(now.getTime() + 8 * 3600000).toISOString().slice(0, 10); }
function monthRange(value) {
  const month = text(value) || manilaDay().slice(0, 7);
  if (!/^(20\d{2})-(0[1-9]|1[0-2])$/.test(month)) throw httpError(422, 'Choose a valid month.');
  const [year, m] = month.split('-').map(Number);
  return { month, start: new Date(Date.UTC(year, m - 1, 1, -8)), end: new Date(Date.UTC(year, m, 1, -8)),
    label: new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date(Date.UTC(year, m - 1, 1))) };
}
function date(value, label) {
  const result = text(value);
  if (!result) return '';
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(result) || Number.isNaN(Date.parse(result)) || new Date(result).toISOString().slice(0, 10) !== result) throw httpError(422, label + ' must be a valid date.');
  return result;
}
function validateDraft(input) {
  const progress = text(input.progress);
  if (!PROGRESS.includes(progress)) throw httpError(422, 'Choose a report progress.');
  const rawIds = text(input.feedbackIds);
  const feedbackIds = rawIds ? [...new Set(rawIds.split(',').map(s => id(s.trim())))] : [];
  if (feedbackIds.includes(null) || feedbackIds.length > 30) throw httpError(422, 'Use up to 30 feedback IDs, separated by commas.');
  if (text(input.categoryId) && !id(input.categoryId)) throw httpError(422, 'Choose a valid category.');
  return {
    title: bounded(input.title, 'Title', 5, 150),
    youSaid: bounded(input.youSaid, 'You said', 10, 4000),
    action: bounded(input.action, 'Action or decision', 10, 6000),
    office: bounded(input.office, 'Responsible office', 2, 150),
    categoryId: id(input.categoryId), progress,
    completedOn: date(input.completedOn, 'Completion date'),
    nextUpdate: date(input.nextUpdate, 'Next update'),
    nextStep: bounded(input.nextStep, 'Next step or alternative', 0, 2000),
    evidenceNote: bounded(input.evidenceNote, 'Evidence description', 0, 2000),
    evidenceCaption: bounded(input.evidenceCaption, 'Image description', 0, 300),
    updateNote: bounded(input.updateNote, 'Public update note', 0, 1000), feedbackIds
  };
}
function validatePublication(draft) {
  if (draft.progress === 'Completed' && (!draft.completedOn || draft.completedOn > manilaDay())) throw httpError(422, 'Completed reports need a completion date that is not in the future.');
  if (draft.progress === 'In progress' && (!draft.nextStep || !draft.nextUpdate)) throw httpError(422, 'Ongoing reports need a next step and next update date.');
  if (draft.evidenceId && !draft.evidenceCaption) throw httpError(422, 'Describe the evidence image before publishing.');
}
module.exports = { PROGRESS, manilaDay, monthRange, validateDraft, validatePublication };
