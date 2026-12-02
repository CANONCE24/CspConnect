'use strict';
const fs=require('node:fs/promises');const path=require('node:path');const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),target=path.join(root,'.local','defense-build');
async function command(args,cwd){return new Promise((resolve,reject)=>{const p=spawn(process.execPath,args,{cwd,windowsHide:true,env:{...process.env,NODE_ENV:'production'}});p.stdout.pipe(process.stdout);p.stderr.pipe(process.stderr);p.on('error',reject);p.on('close',code=>code===0?resolve():reject(new Error('Build command exited '+code)));});}
(async()=>{
 if(process.argv.includes('--smoke')){
  const {createApp}=require(path.join(target,'src/app'));
  const app=createApp({config:{nodeEnv:'production',sessionSecret:'isolated-production-package-smoke-secret',googleClientId:'',googleClientSecret:''},healthCheck:async()=>{}});
  const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  try{const r=await fetch('http://127.0.0.1:'+server.address().port+'/healthz');if(r.status!==200)throw new Error('Packaged health smoke failed');const css=await fetch('http://127.0.0.1:'+server.address().port+'/css/design-system.css');if(css.status!==200)throw new Error('Packaged CSS missing');console.log('Production dependency install and packaged Express/asset smoke passed. Database health was stubbed; hosted connectivity is a separate preflight.');}finally{await new Promise(resolve=>server.close(resolve));app.locals.sessionStore.close?.();await require(path.join(target,'src/config/db')).pool.end();}return;
 }
 await fs.mkdir(target,{recursive:true});
 for(const p of ['package.json','package-lock.json'])await fs.copyFile(path.join(root,p),path.join(target,p));
 for(const p of ['src','views','public/css','public/js','public/images'])await fs.cp(path.join(root,p),path.join(target,p),{recursive:true});
 const npm=path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js');
 await command([npm,'ci','--omit=dev','--no-audit','--no-fund'],target);
 await command([__filename,'--smoke'],target);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
