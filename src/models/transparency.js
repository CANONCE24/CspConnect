'use strict';
const { id, text, httpError } = require('../utils/validation');
const { monthRange, validateDraft, validatePublication, PROGRESS } = require('../services/transparency');
const parse = value => typeof value === 'string' ? JSON.parse(value) : value;
const needId = value => { const result = id(value); if (!result) throw httpError(404, 'Report was not found.'); return result; };
function createTransparencyStore(pool) {
  async function transaction(fn) {
    const db = await pool.getConnection();
    try { await db.beginTransaction(); const result = await fn(db); await db.commit(); return result; }
    catch (error) { await db.rollback(); throw error; } finally { db.release(); }
  }
  async function locked(db, reportId, version) {
    const [[row]] = await db.execute('SELECT * FROM transparency_reports WHERE id=? FOR UPDATE', [needId(reportId)]);
    if (!row) throw httpError(404, 'Report was not found.');
    if (row.version !== id(version)) throw httpError(409, 'This report changed in another window. Reload it before saving or publishing.');
    return row;
  }
  async function requireAdministrator(db, adminId) {
    const [[admin]] = await db.execute("SELECT id FROM users WHERE id=? AND role='admin'", [needId(adminId)]);
    if (!admin) throw httpError(403, 'Administrator access is required.');
  }
  async function save(reportId, input, adminId, image) {
    const draft = validateDraft(input);
    return transaction(async db => {
      await requireAdministrator(db, adminId);
      if (input.feedbackReferences !== undefined) {
        if (typeof input.feedbackReferences !== 'string' || input.feedbackReferences.length > 1300) throw httpError(422, 'Use up to 30 feedback reference numbers, separated by commas.');
        const references = [...new Set(input.feedbackReferences.split(',').map(s => s.trim()).filter(Boolean))];
        if (references.length > 30) throw httpError(422, 'Link no more than 30 feedback submissions.');
        draft.feedbackIds = [];
        for (const reference of references) {
          const [[feedback]] = await db.execute('SELECT id FROM feedback WHERE reference=?', [reference]);
          if (!feedback) throw httpError(422, 'A feedback reference number was not found. Check the numbers and try again.');
          draft.feedbackIds.push(feedback.id);
        }
      }
      if (draft.categoryId) {
        const [[category]] = await db.execute('SELECT id FROM categories WHERE id=?', [draft.categoryId]);
        if (!category) throw httpError(422, 'Choose an existing category.');
      }
      for (const feedbackId of draft.feedbackIds) {
        const [[feedback]] = await db.execute('SELECT id FROM feedback WHERE id=?', [feedbackId]);
        if (!feedback) throw httpError(422, 'A linked feedback ID does not exist.');
      }
      let row;
      if (reportId) row = await locked(db, reportId, input.version);
      else {
        const [result] = await db.execute('INSERT INTO transparency_reports (draft_json,created_by,updated_by) VALUES (?,?,?)', ['{}', adminId, adminId]);
        reportId = result.insertId;
      }
      draft.evidenceId = row ? parse(row.draft_json).evidenceId || null : null;
      if (input.removeEvidence === '1') draft.evidenceId = null;
      if (image) {
        const [result] = await db.execute('INSERT INTO transparency_evidence (report_id,image) VALUES (?,?)', [reportId, image]);
        draft.evidenceId = result.insertId;
      }
      await db.execute('UPDATE transparency_reports SET draft_json=?,version=version+1,updated_by=?,updated_at=CURRENT_TIMESTAMP(3) WHERE id=?', [JSON.stringify(draft), adminId, reportId]);
      return reportId;
    });
  }
  async function publish(reportId, version, adminId, confirmed) {
    if (confirmed !== '1') throw httpError(422, 'Confirm that this report and evidence are suitable for the campus community.');
    return transaction(async db => {
      await requireAdministrator(db, adminId);
      const row = await locked(db, reportId, version);
      if (row.published_json && row.published_version === row.version) return;
      const draft = parse(row.draft_json);
      validatePublication(draft);
      if (row.published_at && !draft.updateNote) throw httpError(422, 'Add a public update note explaining this change before publishing.');
      const action = row.published_at ? 'Updated' : 'Published';
      await db.execute('INSERT INTO transparency_revisions (report_id,action,note,snapshot_json,changed_by) VALUES (?,?,?,?,?)', [reportId, action, draft.updateNote || 'Report published.', row.draft_json, adminId]);
      await db.execute('UPDATE transparency_reports SET published_json=draft_json,published_version=version+1,version=version+1,published_at=COALESCE(published_at,CURRENT_TIMESTAMP(3)),public_updated_at=CURRENT_TIMESTAMP(3),updated_by=? WHERE id=?', [adminId, reportId]);
    });
  }
  async function unpublish(reportId, version, adminId, reason) {
    reason = text(reason);
    if (reason.length < 5 || reason.length > 1000) throw httpError(422, 'Provide a withdrawal reason of 5–1,000 characters.');
    return transaction(async db => {
      await requireAdministrator(db, adminId);
      const row = await locked(db, reportId, version);
      if (!row.published_json) return;
      await db.execute('INSERT INTO transparency_revisions (report_id,action,note,snapshot_json,changed_by) VALUES (?,\'Unpublished\',?,?,?)', [reportId, reason, row.published_json, adminId]);
      await db.execute('UPDATE transparency_reports SET published_json=NULL,published_version=NULL,version=version+1,updated_by=?,updated_at=CURRENT_TIMESTAMP(3) WHERE id=?', [adminId, reportId]);
    });
  }
  async function detail(reportId, admin = false) {
    const [[row]] = await pool.execute('SELECT * FROM transparency_reports WHERE id=?' + (admin ? '' : ' AND published_json IS NOT NULL'), [needId(reportId)]);
    if (!row) throw httpError(404, 'Report was not found.');
    const report = parse(admin ? row.draft_json : row.published_json);
    const links = [];
    for (const feedbackId of report.feedbackIds || []) {
      const [[link]] = await pool.execute('SELECT id,title,reference,is_published FROM feedback WHERE id=?' + (admin ? '' : ' AND is_published=1'), [feedbackId]);
      if (link) links.push(link);
    }
    const [history] = await pool.execute(`SELECT r.action,r.note,r.created_at${admin ? ',u.name AS author' : ''} FROM transparency_revisions r ${admin ? 'INNER JOIN users u ON u.id=r.changed_by' : ''} WHERE r.report_id=? ${admin ? '' : "AND r.action <> 'Unpublished'"} ORDER BY r.id DESC`, [reportId]);
    const [[category]] = report.categoryId ? await pool.execute('SELECT name FROM categories WHERE id=?', [report.categoryId]) : [[]];
    return { id: row.id, report, links, history, category: category?.name || 'Campus-wide', publishedAt: row.published_at,
      publicUpdatedAt: row.public_updated_at, ...(admin ? { version: row.version, isPublished: !!row.published_json, hasChanges: row.version !== row.published_version } : {}) };
  }
  async function list({ admin = false, month, categoryId, progress, search = '', view = '', page = 1 } = {}) {
    const filters = [], params = [], column = admin ? 'draft_json' : 'published_json';
    if (!admin) filters.push('published_json IS NOT NULL');
    if (admin && view === 'drafts') filters.push('published_json IS NULL');
    if (admin && view === 'published') filters.push('published_json IS NOT NULL');
    if (!admin && month) { const range = monthRange(month); filters.push('public_updated_at >= ? AND public_updated_at < ?'); params.push(range.start, range.end); }
    if (id(categoryId)) { filters.push(`JSON_UNQUOTE(JSON_EXTRACT(${column},'$.categoryId'))=?`); params.push(String(categoryId)); }
    if (PROGRESS.includes(progress)) { filters.push(`JSON_UNQUOTE(JSON_EXTRACT(${column},'$.progress'))=?`); params.push(progress); }
    if (text(search)) { filters.push(`LOCATE(LOWER(?),LOWER(CONCAT(JSON_UNQUOTE(JSON_EXTRACT(${column},'$.title')),' ',JSON_UNQUOTE(JSON_EXTRACT(${column},'$.youSaid')),' ',JSON_UNQUOTE(JSON_EXTRACT(${column},'$.action')))))>0`); params.push(text(search).slice(0, 150)); }
    const where = filters.length ? ' WHERE ' + filters.join(' AND ') : '';
    const [[counts]] = await pool.execute('SELECT COUNT(*) AS total FROM transparency_reports' + where, params);
    const pages = Math.max(1, Math.ceil(counts.total / 12)); page = Math.min(id(page) || 1, pages);
    const [rows] = await pool.execute(`SELECT id,${column} AS data,version,published_version,published_json IS NOT NULL AS is_published,public_updated_at,updated_at FROM transparency_reports${where} ORDER BY ${admin ? 'updated_at' : 'public_updated_at'} DESC,id DESC LIMIT 12 OFFSET ?`, [...params, (page - 1) * 12]);
    return { items: rows.map(row => ({ id: row.id, report: parse(row.data), isPublished: !!row.is_published, hasChanges: row.version !== row.published_version, updatedAt: admin ? row.updated_at : row.public_updated_at })), total: Number(counts.total), pages, page };
  }
  async function stats(month) {
    const range = monthRange(month);
    const [[counts]] = await pool.execute(`SELECT COUNT(*) AS total,COALESCE(SUM(status IN ('Submitted','Under Review','In Progress')),0) AS open,COALESCE(SUM(status='Resolved'),0) AS resolved,COALESCE(SUM(status='Closed'),0) AS closed FROM feedback WHERE created_at>=? AND created_at<?`, [range.start, range.end]);
    return { ...range, ...counts };
  }
  async function evidence(reportId, preview = false) {
    const [[row]] = await pool.execute(`SELECT e.image FROM transparency_reports r INNER JOIN transparency_evidence e ON e.report_id=r.id AND e.id=JSON_EXTRACT(${preview ? 'r.draft_json' : 'r.published_json'},'$.evidenceId') WHERE r.id=?`, [needId(reportId)]);
    if (!row) throw httpError(404, 'Evidence was not found.');
    return row.image;
  }
  return { save, publish, unpublish, detail, list, stats, evidence };
}
module.exports = { createTransparencyStore };
