'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
async function migrate(pool = require('../src/config/db').pool) {
  const sql = await fs.readFile(path.join(__dirname, 'transparency-schema.sql'), 'utf8');
  for (const statement of sql.split(';').map(s => s.trim()).filter(Boolean)) await pool.query(statement);
}
if (require.main === module) migrate().then(() => console.log('Transparency tables are ready. Existing records were preserved.'))
  .catch(error => { console.error('Transparency migration failed:', error.code || error.message); process.exitCode = 1; })
  .finally(() => require('../src/config/db').pool.end());
module.exports = { migrate };
