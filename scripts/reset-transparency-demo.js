'use strict';
// Explicitly requested local activity replacement. Never runs on application startup.
require('dotenv').config({quiet:true});
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {promisify}=require('node:util');
const {execFile}=require('node:child_process');
const {pool}=require('../src/config/db');
const {manilaDay}=require('../src/services/transparency');
const tables=['transparency_revisions','transparency_evidence','transparency_reports','feedback_notifications','feedback_email_retries','feedback_email_attempts','feedback_email_outbox','comment_moderation_history','comment_reports','comment_moderation','feedback_comments','feedback_reactions','feedback_responses','feedback_status_history','feedback','support_history','support_messages','support_tickets','emergency_history','emergency_reports'];
async function main(){
  assert(process.argv.includes('--reset'),'Pass --reset to replace local activity.');
  const host=process.env.DATABASE_HOST||process.env.DB_HOST||'127.0.0.1';
  const database=process.env.DATABASE_NAME||process.env.DB_NAME;
  assert(['localhost','127.0.0.1'].includes(host)&&process.env.NODE_ENV!=='production','Local development only.');
  assert(/^cspc_[a-z0-9_]+$/.test(database),'Unexpected database.');
  const directory=path.resolve(__dirname,'../.local/backups');await fs.mkdir(directory,{recursive:true});
  const backup=path.join(directory,'before-transparency-reset-'+new Date().toISOString().replace(/[:.]/g,'-')+'.sql');
  const executable=process.env.MYSQLDUMP_BIN||'C:/xampp/mysql/bin/mysqldump.exe';
  await promisify(execFile)(executable,['--no-defaults','--host='+host,'--port='+(process.env.DATABASE_PORT||process.env.DB_PORT||3306),'--user='+(process.env.DATABASE_USER||process.env.DB_USER||'root'),'--single-transaction','--skip-lock-tables','--hex-blob','--result-file='+backup,database],{env:{...process.env,MYSQL_PWD:process.env.DATABASE_PASSWORD||process.env.DB_PASSWORD||''},windowsHide:true});
  const dump=await fs.readFile(backup,'utf8');assert(dump.includes('Dump completed on')&&dump.includes('CREATE TABLE `users`'),'Backup incomplete.');
  const db=await pool.getConnection();
  try{
    await db.beginTransaction();
    const [[selected]]=await db.query('SELECT DATABASE() AS name');assert.equal(selected.name,database);
    const [[admin]]=await db.query("SELECT id FROM users WHERE role='admin' ORDER BY id LIMIT 1");
    const [[student]]=await db.query("SELECT id FROM users WHERE role='student' ORDER BY (password_hash IS NOT NULL OR google_id IS NOT NULL) DESC,id LIMIT 1");
    assert(admin&&student,'Existing administrator and student accounts required.');
    const [categories]=await db.query('SELECT id,name FROM categories WHERE active=1 ORDER BY id');assert(categories.length);
    const [[before]]=await db.query('SELECT COUNT(*) AS total FROM users');
    for(const table of tables)await db.query('DELETE FROM `'+table+'`');
    const samples=[
      {title:'Library Wi-Fi improvements',status:'Resolved',progress:'Completed',office:'IT Office',concern:'Students report frequent Wi-Fi disconnections in the library.',action:'The faulty access point was replaced and connection stability was checked.',next:''},
      {title:'Additional cafeteria seating',status:'In Progress',progress:'In progress',office:'Facilities Office',concern:'Students need more seating near the cafeteria during lunch.',action:'The office is reviewing available spaces and seating costs.',next:'Finalize the proposed seating arrangement.'},
      {title:'Weekend library hours',status:'Closed',progress:'Decision explained',office:'Library Office',concern:'Students request longer library opening hours on weekends.',action:'The request cannot proceed this semester because additional staff are unavailable.',next:'Review extended hours during examination week.'},
      {title:'Classroom ventilation concern',status:'Submitted',office:'Facilities Office',concern:'Students report poor airflow and uncomfortable temperatures during afternoon classes.'}
    ];
    const records=[];
    for(const [index,sample] of samples.entries()){
      const category=categories.find(c=>c.name.toLowerCase().includes(index===1||index===3?'facilit':'academic'))||categories[0];
      const description=sample.concern;
      const [insert]=await db.execute('INSERT INTO feedback(user_id,category_id,type,title,description,status,is_anonymous,is_published,published_at,resolved_at) VALUES (?,?,\'Concern\',?,?,?,1,?,IF(?=1,CURRENT_TIMESTAMP,NULL),IF(?=\'Resolved\',CURRENT_TIMESTAMP,NULL))',[student.id,category.id,sample.title,description,sample.status,index<3?1:0,index<3?1:0,sample.status]);
      const feedbackId=insert.insertId,reference='FB-'+manilaDay().slice(0,4)+'-'+String(feedbackId).padStart(5,'0');
      await db.execute('UPDATE feedback SET reference=? WHERE id=?',[reference,feedbackId]);
      await db.execute("INSERT INTO feedback_status_history(feedback_id,status,changed_by) VALUES (?,'Submitted',?)",[feedbackId,student.id]);
      if(sample.action){
        await db.execute("INSERT INTO feedback_status_history(feedback_id,previous_status,status,changed_by,resolution_summary,rejection_reason,additional_message) VALUES (?,'Submitted',?,?,?,?,?)",[feedbackId,sample.status,admin.id,sample.status==='Resolved'?sample.action:null,sample.status==='Closed'?sample.action:null,sample.action]);
        await db.execute('INSERT INTO feedback_responses(feedback_id,admin_id,body) VALUES (?,?,?)',[feedbackId,admin.id,sample.action]);
        const report={title:sample.title,youSaid:description,action:sample.action,office:sample.office,categoryId:category.id,progress:sample.progress,completedOn:sample.progress==='Completed'?manilaDay():'',nextUpdate:sample.progress==='In progress'?manilaDay(new Date(Date.now()+7*86400000)):'',nextStep:sample.next,evidenceNote:'',evidenceCaption:'',evidenceId:null,updateNote:'Report published.',feedbackIds:[feedbackId]};
        const json=JSON.stringify(report);
        const [result]=await db.execute('INSERT INTO transparency_reports(draft_json,published_json,version,published_version,created_by,updated_by,published_at,public_updated_at) VALUES (?,?,1,1,?,?,CURRENT_TIMESTAMP(3),CURRENT_TIMESTAMP(3))',[json,json,admin.id,admin.id]);
        await db.execute("INSERT INTO transparency_revisions(report_id,action,note,snapshot_json,changed_by) VALUES (?,'Published',?,?,?)",[result.insertId,report.updateNote,json,admin.id]);
        records.push({reference,feedbackId,reportId:result.insertId});
      }else records.push({reference,feedbackId,private:true});
    }
    const [[after]]=await db.query('SELECT COUNT(*) AS total FROM users');assert.equal(before.total,after.total);
    const [[counts]]=await db.query('SELECT (SELECT COUNT(*) FROM feedback) AS feedback,(SELECT COUNT(*) FROM transparency_reports) AS reports');assert.equal(counts.feedback,4);assert.equal(counts.reports,3);
    await db.commit();console.log(JSON.stringify({backup,accountsPreserved:after.total,...counts,records},null,2));
  }catch(error){await db.rollback();throw error;}finally{db.release();}
}
main().catch(error=>{console.error(error.code||error.message);process.exitCode=1;}).finally(()=>pool.end());
