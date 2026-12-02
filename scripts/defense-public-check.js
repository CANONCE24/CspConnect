'use strict';
// Public GETs only. Does not sign in, submit forms, or mutate deployed records.
const fs=require('node:fs');const dns=require('node:dns/promises');const tls=require('node:tls');
const {chromium}=require('playwright-core');
const origin='https://cspcfeedbacksuggest.me';const results={checkedAt:new Date().toISOString(),origin,scope:'Unauthenticated public GET requests; no deployed writes',http:[]};
(async()=>{
 fs.mkdirSync('defense/results',{recursive:true});fs.mkdirSync('defense/screenshots',{recursive:true});
 try{results.dns=await dns.lookup(new URL(origin).hostname,{all:true});}catch(e){results.dnsError=e.code;}
 results.tls=await new Promise(resolve=>{const s=tls.connect({host:new URL(origin).hostname,port:443,servername:new URL(origin).hostname,rejectUnauthorized:true},()=>{const c=s.getPeerCertificate();resolve({authorized:s.authorized,protocol:s.getProtocol(),subject:c.subject?.CN,issuer:c.issuer?.O,validFrom:c.valid_from,validTo:c.valid_to});s.end();});s.setTimeout(15000,()=>{resolve({error:'TLS timeout'});s.destroy();});s.on('error',e=>resolve({error:e.code||e.message}));});
 for(const route of ['/','/login','/signup','/healthz','/admin','/security','/defense/index.html']){
  try{const r=await fetch(origin+route,{signal:AbortSignal.timeout(20000),redirect:'follow'});const body=await r.text();results.http.push({route,status:r.status,url:r.url,title:body.match(/<title>([^<]*)<\/title>/i)?.[1],health:route==='/healthz'?body.slice(0,100):undefined,headers:Object.fromEntries(['strict-transport-security','content-security-policy','x-content-type-options','referrer-policy','cache-control'].map(k=>[k,r.headers.get(k)]))});}catch(e){results.http.push({route,error:e.cause?.code||e.message});}
 }
 let browser;
 try{browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});const page=await browser.newPage({viewport:{width:1440,height:900}});const r=await page.goto(origin+'/login',{waitUntil:'domcontentloaded',timeout:30000});await page.screenshot({path:'defense/screenshots/deployed-login.png',fullPage:true});results.browser={status:r.status(),title:await page.title(),screenshot:'screenshots/deployed-login.png',overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)};}catch(e){results.browser={error:e.message.split('\n')[0]};}finally{await browser?.close();}
 fs.writeFileSync('defense/results/public-deployment.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
