'use strict';
// Reports paths and variable names only; never prints discovered secret values.
const fs=require('node:fs');const path=require('node:path');const cp=require('node:child_process');
const root=path.resolve(__dirname,'..');const secrets=[];
for(const file of ['.env','.env.deploy'])if(fs.existsSync(path.join(root,file)))for(const[key,value]of Object.entries(require('dotenv').parse(fs.readFileSync(path.join(root,file)))))if(/PASSWORD|SECRET|API_KEY/.test(key)&&value.length>=8)secrets.push({key,value});
const names=cp.execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);const findings=[];
for(const file of names){if(!/\.(?:js|ejs|json|md|html|css|txt|csv|sql|yaml|yml)$/.test(file)&&!file.endsWith('.env.example'))continue;const full=path.join(root,file);if(!fs.existsSync(full)||fs.statSync(full).size>6e6)continue;const content=fs.readFileSync(full,'utf8');for(const s of secrets)if(content.includes(s.value))findings.push({file,variable:s.key});}
const ignored={};for(const name of ['.env','.env.deploy']){try{ignored[name]=Boolean(cp.execFileSync('git',['check-ignore',name],{cwd:root,encoding:'utf8'}).trim());}catch{ignored[name]=false;}}
const result={checkedAt:new Date().toISOString(),scope:'Exact current configured secret values (minimum 8 characters) scanned in Git-visible text files; no values logged. Not a complete entropy or Git-history secret scanner.',findings,ignored};
fs.writeFileSync(path.join(root,'defense/results/secret-scan.json'),JSON.stringify(result,null,2));console.log('Configured-secret matches: '+findings.length+'; env files ignored: '+Object.values(ignored).every(Boolean));if(findings.length||Object.values(ignored).some(x=>!x))process.exitCode=1;
