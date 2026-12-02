'use strict';
// Read-only preflight. Never initializes or migrates a database.
const envFile = process.argv.find(arg => arg.startsWith('--env='))?.slice(6);
require('dotenv').config({quiet:true,...(envFile ? {path:envFile,override:true} : {})});
async function main() {
  const {loadConfig}=require('../src/config/env');
  const config=loadConfig({strict:true});
  const issues=[];
  if(config.nodeEnv!=='production') issues.push('NODE_ENV must be production for the deployment check.');
  if(!config.smtpEnabled || !config.smtpHost || !config.smtpUser || !config.smtpPassword || !config.smtpFrom) issues.push('Configure SMTP for account verification, password recovery, and feedback notifications.');
  if(config.smtpAllowInsecureLocal) issues.push('Disable SMTP_ALLOW_INSECURE_LOCAL.');
  const host=process.env.DATABASE_HOST||process.env.DB_HOST;
  if(!host || ['localhost','127.0.0.1'].includes(host)) issues.push('Configure the hosted MySQL connection.');
  if(issues.length) throw new Error(issues.join('\n'));
  const {pool}=require('../src/config/db');
  try {
    for(const table of ['users','categories','feedback','sessions','emergency_reports','support_tickets','feedback_notifications','feedback_email_outbox','comment_moderation','email_verifications','transparency_reports','transparency_evidence','transparency_revisions']) {
      try {await pool.query('SELECT 1 FROM `'+table+'` LIMIT 1');}
      catch(error) {if(error.code==='ER_NO_SUCH_TABLE')throw new Error('Missing database table: '+table+'. Apply the corresponding migration before deployment.');throw error;}
    }
    const [[legacy]]=await pool.query("SELECT COUNT(*) AS total FROM feedback WHERE attachment_url LIKE 'https://%' OR attachment_path LIKE '%/%'");
    if(legacy.total) throw new Error('Existing feedback contains legacy cloud attachment URLs. Migrate those images to protected storage before deployment.');
    console.log('Production configuration and required database tables passed. Verify live OAuth, SMTP delivery, and Cloudinary uploads on the deployed URL.');
  } finally {await pool.end();}
}
main().catch(error=>{console.error('Deployment check failed:',error.code||error.message);process.exitCode=1;});
