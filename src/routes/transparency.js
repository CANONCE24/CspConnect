'use strict';
const express = require('express');
const multer = require('multer');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { id, text, httpError } = require('../utils/validation');
const { PROGRESS, monthRange } = require('../services/transparency');
const { processImage } = require('../services/uploads');
const evidenceUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 22, parts: 24, fieldSize: 24000 } }).single('evidence');
function transparencyRoutes(store, feedbackStore) {
  const router = express.Router();
  router.use(['/transparency', '/admin/transparency'], requireAuth);
  router.use('/admin/transparency', requireAdmin);
  router.use(['/transparency', '/admin/transparency'], (_req, res, next) => { res.locals.active = 'transparency'; res.locals.progressOptions = PROGRESS; next(); });
  const reportId = req => { const result = id(req.params.id); if (!result) throw httpError(404, 'Report was not found.'); return result; };
  const flash = (req, message) => { req.session.flash = { type: 'success', message }; };
  const listUrl = (base, query, page) => base + '?' + new URLSearchParams({ ...query, page });
  router.get('/transparency', async (req, res) => {
    const range = monthRange(req.query.month);
    const filters = { month: range.month, categoryId: String(id(req.query.categoryId) || ''), progress: PROGRESS.includes(req.query.progress) ? req.query.progress : '', search: text(req.query.search).slice(0, 150) };
    const [result, stats, categories] = await Promise.all([store.list({ ...filters, page: req.query.page }), store.stats(range.month), feedbackStore.categories(true)]);
    res.render('transparency/board', { title: 'Campus Transparency', filters, result, stats, categories, listUrl });
  });
  router.get('/transparency/:id/evidence', async (req, res) => {
    const preview = req.query.preview === '1';
    if (preview && req.user.role !== 'admin') throw httpError(404, 'Evidence was not found.');
    res.set('Cache-Control', 'private, no-store').type('image/webp').send(await store.evidence(reportId(req), preview));
  });
  router.get('/transparency/:id', async (req, res) => {
    res.render('transparency/detail', { title: 'Transparency Report', detail: await store.detail(reportId(req)), preview: false, error: '' });
  });
  router.get('/admin/transparency', async (req, res) => {
    const filters = { view: ['drafts', 'published'].includes(req.query.view) ? req.query.view : '', search: text(req.query.search).slice(0, 150) };
    const result = await store.list({ admin: true, ...filters, page: req.query.page });
    res.render('transparency/manage', { title: 'Manage Transparency', filters, result, listUrl });
  });
  async function editor(res, detail, error = '') {
    if (!error && detail.isPublished && !detail.hasChanges) detail.report.updateNote = '';
    res.render('transparency/edit', { title: detail.id ? 'Edit Transparency Report' : 'Create Transparency Report', detail, categories: await feedbackStore.categories(true), error });
  }
  router.get('/admin/transparency/new', async (req, res) => {
    let report = { progress: 'In progress', feedbackIds: [] };
    let links = [];
    if (req.query.feedbackId) {
      const feedback = await feedbackStore.detail(id(req.query.feedbackId), { admin: true, userId: req.user.id });
      if (!feedback) throw httpError(404, 'Feedback was not found.');
      links = [feedback];
      report = { ...report, title: feedback.title, youSaid: feedback.description, categoryId: feedback.category_id, feedbackIds: [feedback.id],
        action: [...(feedback.history || [])].reverse().find(item => item.resolution_summary)?.resolution_summary || '' };
    }
    await editor(res, { id: null, report, version: '', isPublished: false, links, history: [] });
  });
  router.get('/admin/transparency/:id/edit', async (req, res) => editor(res, await store.detail(reportId(req), true)));
  async function save(req, res) {
    const target = req.params.id ? reportId(req) : null;
    try {
      const image = req.file ? await processImage(req.file).catch(() => { throw httpError(422, 'Choose a valid JPG, PNG, or WebP evidence image, up to 5 MB.'); }) : null;
      const savedId = await store.save(target, req.body, req.user.id, image);
      flash(req, 'Draft saved. Review the preview before publishing.');
      res.redirect('/admin/transparency/' + savedId + '/preview');
    } catch (error) {
      if (error.status !== 422) throw error;
      const previous = target ? await store.detail(target, true) : { id: null, version: '', links: [], history: [], isPublished: false, report: {} };
      res.status(422);
      await editor(res, { ...previous, version: req.body.version || previous.version, report: { ...req.body, evidenceId: previous.report.evidenceId, feedbackIds: text(req.body.feedbackIds).split(',').map(s => s.trim()).filter(Boolean) } }, error.message + (req.file ? ' Select the image again when retrying.' : ''));
    }
  }
  router.post('/admin/transparency', evidenceUpload, save);
  router.post('/admin/transparency/:id/save', evidenceUpload, save);
  router.get('/admin/transparency/:id/preview', async (req, res) => {
    res.render('transparency/detail', { title: 'Preview Transparency Report', detail: await store.detail(reportId(req), true), preview: true, error: '' });
  });
  router.post('/admin/transparency/:id/publish', async (req, res) => {
    try { await store.publish(reportId(req), req.body.version, req.user.id, req.body.confirmed); }
    catch (error) {
      if (error.status !== 422) throw error;
      return res.status(422).render('transparency/detail', { title: 'Preview Transparency Report', detail: await store.detail(reportId(req), true), preview: true, error: error.message });
    }
    flash(req, 'Transparency report published to the campus community.'); res.redirect('/transparency/' + reportId(req));
  });
  router.post('/admin/transparency/:id/unpublish', async (req, res) => {
    await store.unpublish(reportId(req), req.body.version, req.user.id, req.body.reason);
    flash(req, 'Report withdrawn from the board. Its draft and revision history are retained.'); res.redirect('/admin/transparency/' + reportId(req) + '/edit');
  });
  return router;
}
module.exports = { transparencyRoutes };
