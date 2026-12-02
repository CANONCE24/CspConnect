'use strict';
async function migrate(pool = require('../src/config/db').pool) {
  const [columns] = await pool.query('SHOW COLUMNS FROM feedback');
  if (!columns.some(column => column.Field === 'attachment_url')) await pool.query('ALTER TABLE feedback ADD COLUMN attachment_url VARCHAR(2048) NULL AFTER attachment_path');
}
if (require.main === module) migrate().then(() => console.log('Upload metadata schema is ready. Existing images were preserved.'))
  .catch(error => { console.error(error.code || error.message); process.exitCode = 1; })
  .finally(() => require('../src/config/db').pool.end());
module.exports = {migrate};
