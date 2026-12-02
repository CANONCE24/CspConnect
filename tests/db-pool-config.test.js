'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');

test('database connection budget defaults low and rejects invalid overrides',()=>{
  for(const [value,expected] of [['',2],['1',1],['4',4],['0',null],['bad',null],['1.5',null]]) {
    const result=spawnSync(process.execPath,['-e',"const {pool}=require('./src/config/db'); console.log(pool.pool.config.connectionLimit); pool.end();"],{
      cwd:require('node:path').resolve(__dirname,'..'),env:{...process.env,DB_CONNECTION_LIMIT:value},encoding:'utf8'
    });
    if(expected===null) {
      assert.notEqual(result.status,0);
      assert.match(result.stderr,/DB_CONNECTION_LIMIT must be/);
    } else {
      assert.equal(result.status,0,result.stderr);
      assert.equal(Number(result.stdout.trim()),expected);
    }
  }
});
