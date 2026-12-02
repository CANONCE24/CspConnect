'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const request=require('supertest');
const {fixtureApp,fixtureStore}=require('./support');

test('guardhouse error recovery points to its authorized dashboard',async()=>{
 const store=fixtureStore();store.users.push({id:844,name:'Guard',email:'guard@example.test',role:'security',email_verified_at:new Date(),password_verified_at:new Date(),session_version:0});
 const fixture=await fixtureApp({store,userIds:{guard:844},config:{securityEmails:['guard@example.test']}});
 try{const r=await request(fixture.app).get('/does-not-exist').set('Cookie',fixture.cookies.guard).expect(404);
  assert.match(r.text,/href="\/security">Return to dashboard/);
 }finally{fixture.sessionStore.clear(()=>{});}
});

test('static asset reloads do not consume the dynamic request allowance',async()=>{
 const fixture=await fixtureApp();
 try{
  for(let i=0;i<501;i++)await request(fixture.app).get('/css/design-system.css').expect(200);
  await request(fixture.app).get('/login').expect(200);
  // Dynamic traffic must still be limited after static files are excluded.
  let status;
  for(let i=0;i<500;i++)status=(await request(fixture.app).get('/login')).status;
  assert.equal(status,429);
 }finally{fixture.sessionStore.clear(()=>{});}
});

test('profile names reject control characters without persisting them',async()=>{
 const fixture=await fixtureApp();
 try{const old=fixture.store.users[0].name;
  const r=await request(fixture.app).post('/account/profile').set('Cookie',fixture.cookies.owner).send({_csrf:fixture.csrfToken,name:'Student\u0000Name'});
  assert.equal(r.status,422);assert.equal(fixture.store.users[0].name,old);
  assert.equal(fixture.store.calls.filter(x=>x.name==='updateProfile').length,0);
 }finally{fixture.sessionStore.clear(()=>{});}
});
