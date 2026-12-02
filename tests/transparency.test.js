'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { monthRange, validateDraft, validatePublication } = require('../src/services/transparency');
const { fixtureApp } = require('./support');
const draft = { title: 'Library network improved', youSaid: 'Students reported unreliable connections.', action: 'The access point was replaced and tested.', office: 'IT Office', progress: 'Completed', completedOn: '2026-01-01', feedbackIds: '11, 12, 11' };
test('monthly reporting uses Philippine month boundaries and rejects invalid periods', () => {
  const range = monthRange('2026-12');
  assert.equal(range.start.toISOString(), '2026-11-30T16:00:00.000Z');
  assert.equal(range.end.toISOString(), '2026-12-31T16:00:00.000Z');
  for (const month of ['2026-13','2026-00','abc']) assert.throws(() => monthRange(month), { status: 422 });
});
test('publication requires a genuine date, next steps and accessible evidence description', () => {
  const valid = validateDraft(draft); assert.deepEqual(valid.feedbackIds, [11,12]); validatePublication(valid);
  assert.throws(() => validateDraft({ ...draft, completedOn: '2026-02-30' }), { status: 422 });
  assert.throws(() => validateDraft({ ...draft, feedbackIds: '11,foo' }), { status: 422 });
  assert.throws(() => validatePublication({ ...valid, completedOn: '2099-12-01' }), { status: 422 });
  assert.throws(() => validatePublication({ ...valid, progress: 'In progress' }), { status: 422 });
  assert.throws(() => validatePublication({ ...valid, evidenceId: 1 }), { status: 422 });
});
test('anonymous and student requests cannot administer reports or preview private evidence', async () => {
  const store = new Proxy({}, { get() { return () => { throw new Error('Access should be denied before model access'); }; } });
  const { app, cookies, csrfToken } = await fixtureApp({ transparencyStore: store });
  await request(app).get('/transparency').expect(302).expect('Location', '/login');
  await request(app).get('/admin/transparency').set('Cookie', cookies.owner).expect(403);
  await request(app).get('/admin/transparency/1/preview').set('Cookie', cookies.owner).expect(403);
  await request(app).get('/transparency/1/evidence?preview=1').set('Cookie', cookies.owner).expect(404);
  await request(app).post('/admin/transparency/1/publish').set('Cookie', cookies.owner).send({ _csrf: csrfToken, version: '1', confirmed: '1' }).expect(403);
  await request(app).post('/admin/transparency/1/publish').set('Cookie', cookies.admin).send({ version: '1', confirmed: '1' }).expect(403);
});
