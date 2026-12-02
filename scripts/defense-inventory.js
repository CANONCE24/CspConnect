'use strict';
const fs=require('node:fs');const path=require('node:path');const cp=require('node:child_process');const crypto=require('node:crypto');
require('dotenv').config({quiet:true});
const root=path.resolve(__dirname,'..'),dest=path.join(root,'defense');
const write=(file,value)=>{fs.mkdirSync(path.dirname(path.join(dest,file)),{recursive:true});fs.writeFileSync(path.join(dest,file),typeof value==='string'?value:JSON.stringify(value,null,2));};
const walk=dir=>fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);
const git=args=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
(async()=>{
 const sources=['src','views','scripts','tests'].flatMap(walk).filter(p=>/\.(js|ejs|sql)$/.test(p));
 const routes=[];
 for(const file of ['src/app.js',...walk('src/routes')]){
  const source=fs.readFileSync(path.join(root,file),'utf8');
  const re=/\b(?:router|app)\.(get|post|put|patch|delete|use)\(\s*(\[[^\]]+\]|'[^']+'|"[^"]+")/g;
  for(const m of source.matchAll(re))for(const pm of m[2].matchAll(/['"]([^'"]+)['"]/g)){
   const line=source.slice(0,m.index).split('\n').length;const signature=source.slice(m.index,source.indexOf('\n',m.index)>0?source.indexOf('\n',m.index):source.length).trim();
   routes.push({method:m[1].toUpperCase(),path:pm[1],file,line,kind:m[1]==='use'?'Middleware mount':pm[1].startsWith('/api/')?'JSON API':'HTML / action',signature});
  }
 }
 write('inventory/routes.json',routes);
 write('routes.md','# Routes and middleware inventory\n\nGenerated from actual router registration expressions. POST actions and JSON APIs are included; `USE` rows are middleware mounts, not endpoints. Guards may be inherited: auth, affiliation completion and forced-password-change gates also apply. See permissions in system.md.\n\n'+ '| Method | Path | Kind | Source | Registration / explicit guards |\n|---|---|---|---|---|\n'+routes.map(r=>`| ${r.method} | \`${r.path}\` | ${r.kind} | [${r.file}:${r.line}](../${r.file}) | \`${r.signature.replace(/\|/g,' / ').replace(/`/g,"'")}\` |`).join('\n')+'\n\nStatic GET mounts: `/css`, `/js`, `/images`. Socket.IO transport is attached by src/services/emergency-realtime.js at `/socket.io`; it requires a valid session and CSRF handshake for events. There is no static mount for /defense or /uploads.\n');
 const refs=git(['log','--format=%H%x09%ad%x09%s','--date=iso-strict']).split('\n').map(line=>{const[commit,date,...subject]=line.split('\t');return{commit,date,subject:subject.join('\t')};});
 let remote='';try{remote=git(['remote','get-url','origin']);if(remote.startsWith('http')){const u=new URL(remote);u.username='';u.password='';u.search='';remote=u.href.replace(/\.git$/,'');}else if(remote.startsWith('git@github.com:'))remote='https://github.com/'+remote.slice(15).replace(/\.git$/,'');else remote='Not recorded';}catch{}
 write('inventory/git.json',{head:git(['rev-parse','HEAD']),commits:refs,remote,workingTree:git(['status','--short']),note:'Uncommitted working-tree changes are not part of HEAD.'});
 write('git-references.md','# Git traceability\n\n'+refs.map(r=>`- ${r.commit} — ${r.date} — ${r.subject}${remote.startsWith('https://github.com/')?' — [commit]('+remote+'/commit/'+r.commit+')':''}`).join('\n')+'\n\nThe current redesign and defense fixes are **uncommitted**. Existing commits do not prove their implementation. Source hashes in inventory/source-hashes.json identify the audited working-tree snapshot; commit after reviewing the changes, then update this inventory. No new commit or pull request was invented.\n');
 const hashes={};for(const p of [...sources,...walk('public/css'),...walk('public/js'),'package.json','package-lock.json','schema.sql','seed.sql','.env.example','render.yaml'])hashes[p]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
 write('inventory/source-hashes.json',{capturedAt:new Date().toISOString(),algorithm:'SHA-256',files:hashes});
 const used=new Set();for(const p of walk('src')){const s=fs.readFileSync(path.join(root,p),'utf8');for(const m of s.matchAll(/(?:process\.env|\be)\.([A-Z][A-Z_0-9]*)/g))used.add(m[1]);}
 const example=require('dotenv').parse(fs.readFileSync(path.join(root,'.env.example')));write('inventory/environment.json',{runtimeVariableNames:[...used].sort(),missingFromExample:[...used].filter(k=>!(k in example)),note:'Names only. Values and credentials intentionally excluded.'});
 const {pool}=require('../src/config/db');
 try{
  const [[version]]=await pool.query('SELECT VERSION() AS version');
  const [columns]=await pool.query('SELECT TABLE_NAME AS tableName,COLUMN_NAME AS name,COLUMN_TYPE AS type,IS_NULLABLE AS nullable,COLUMN_KEY AS columnKey,COLUMN_DEFAULT AS defaultValue,EXTRA AS extra FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME,ORDINAL_POSITION');
  const [relations]=await pool.query('SELECT TABLE_NAME AS child,COLUMN_NAME AS childColumn,REFERENCED_TABLE_NAME AS parent,REFERENCED_COLUMN_NAME AS parentColumn,CONSTRAINT_NAME AS constraintName FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY TABLE_NAME,ORDINAL_POSITION');
  const [indexes]=await pool.query('SELECT TABLE_NAME AS tableName,INDEX_NAME AS name,NON_UNIQUE AS nonUnique,COLUMN_NAME AS columnName,SEQ_IN_INDEX AS position FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME,INDEX_NAME,SEQ_IN_INDEX');
  const schema={capturedAt:new Date().toISOString(),serverVersion:version.version,scope:'Read-only local information_schema metadata; no row data or credentials',columns,relations,indexes};write('inventory/database.json',schema);
  let doc='# Actual local database schema\n\nDatabase engine: '+version.version+'. Captured from information_schema, not inferred from a generic ERD. No personal records included.\n';
  for(const table of [...new Set(columns.map(c=>c.tableName))]){doc+='\n## '+table+'\n\n| Column | Type | Nullable | Key | Extra |\n|---|---|---|---|---|\n'+columns.filter(c=>c.tableName===table).map(c=>`| ${c.name} | ${c.type} | ${c.nullable} | ${c.columnKey} | ${c.extra} |`).join('\n')+'\n';}
  doc+='\n## Foreign keys\n\n| Child column | Referenced column |\n|---|---|\n'+relations.map(r=>`| ${r.child}.${r.childColumn} | ${r.parent}.${r.parentColumn} |`).join('\n');write('database-schema.md',doc);
  const sourceTables=[...fs.readFileSync(path.join(root,'schema.sql'),'utf8').matchAll(/CREATE TABLE (?:IF NOT EXISTS )?(\w+)/g)].map(m=>m[1]);const actual=[...new Set(columns.map(c=>c.tableName))];write('inventory/schema-comparison.json',{sourceTables:sourceTables.length,localTables:actual.length,missingLocally:sourceTables.filter(t=>!actual.includes(t)),localAdditionalTables:actual.filter(t=>!sourceTables.includes(t)),note:'Table-name comparison only; full columns and indexes available in database.json. Migration correctness separately exercised in disposable database tests.'});
  let erd='erDiagram\n';for(const table of actual){erd+='  '+table+' {\n';for(const c of columns.filter(c=>c.tableName===table)){const type=c.type.replace(/\W/g,'_');const key=c.columnKey==='PRI'?' PK':relations.some(r=>r.child===table&&r.childColumn===c.name)?' FK':'';erd+=`    ${type} ${c.name}${key}\n`;}erd+='  }\n';}for(const r of relations){const col=columns.find(c=>c.tableName===r.child&&c.name===r.childColumn);const unique=indexes.filter(i=>i.tableName===r.child&&!i.nonUnique).some(i=>i.columnName===r.childColumn&&indexes.filter(j=>j.tableName===r.child&&j.name===i.name).length===1);erd+=`  ${r.parent} ${col.nullable==='YES'?'|o':'||'}--${unique?'o|':'o{'} ${r.child} : "${r.childColumn}"\n`;}write('diagrams/database-erd.mmd',erd);
 }finally{await pool.end();}
 console.log('Inventory captured: '+routes.length+' route/middleware registrations; schema metadata and source hashes saved.');
})().catch(e=>{console.error(e.code||e.message);process.exitCode=1;});
