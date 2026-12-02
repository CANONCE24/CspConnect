'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {pool}=require('../src/config/db');
const store=require('../src/models/store');

test('Google admin allowlist grants new and returning accounts access and removes unlisted access',async()=>{
  const original=pool.getConnection;
  try {
    for(const existing of [false,true]) for(const allowed of [false,true]) {
      let savedRole;
      pool.getConnection=async()=>({
        async beginTransaction(){},async commit(){},async rollback(){},release(){},
        async execute(sql,args){
          if(sql.startsWith('SELECT id, google_id, role, email,'))return [existing?[{id:1,google_id:'google-id',email:'sacanonce@my.cspc.edu.ph',role:allowed?'student':'admin',email_verified_at:new Date()}]:[]];
          if(sql.startsWith('SELECT id, google_id, role, email_verified_at'))return [[]];
          if(sql.startsWith('INSERT INTO users')){savedRole=args[4];return [{insertId:1}];}
          if(sql.startsWith('UPDATE users SET google_id')){savedRole=args[4];return [{affectedRows:1}];}
          if(sql.startsWith('SELECT id, google_id, name'))return [[{id:1,role:savedRole}]];
          throw new Error('Unexpected query: '+sql);
        }
      });
      const user=await store.upsertGoogleUser({id:'google-id',email:'sacanonce@my.cspc.edu.ph',name:'Sam'},allowed?['sacanonce@my.cspc.edu.ph']:[]);
      assert.equal(user.role,allowed?'admin':'student');
    }
  } finally {pool.getConnection=original;}
});
