'use strict';
const {JSDOM}=require('jsdom');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const read=name=>readFileSync('Enhanced/'+name,'utf8');
const current=JSON.parse(read('manifest.json')).version;
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function check(version){
  const dom=new JSDOM(read('popup.html'),{runScripts:'outside-only'});
  const w=dom.window,d=w.document,get=id=>d.getElementById(id);
  const reload=get('reloadSelf'),listen=reload.addEventListener.bind(reload);
  let reloads=0,onClick,complete,stored;
  reload.addEventListener=(type,fn)=>{if(type==='click')onClick=fn;listen(type,fn)};
  w.chrome={
    runtime:{getManifest:()=>({version}),reload(){reloads++}},
    storage:{local:{
      get:async()=>({mjCN6:{enabled:true,traditional:true,hints:false}}),
      set:changes=>new Promise(resolve=>{stored=changes.mjCN6;complete=resolve})
    }}
  };
  try{
    w.eval(read('popup.js'));await tick();
    assert.equal(get('version').textContent,version);
    assert.equal(get('upgrade').hidden,version===current);
    assert(!get('hints').checked&&get('traditional').checked);
    reload.click();assert.equal(reloads,0);
    get('hints').click();await tick();assert(reload.disabled&&stored.hints);
    onClick?.({isTrusted:true});assert.equal(reloads,0);
    complete();await tick();assert.equal(reload.disabled,false);
    onClick?.({isTrusted:true});onClick?.({isTrusted:true});
    assert.equal(reloads,version===current?0:1);
  }finally{dom.window.close()}
}
(async()=>{await check(current);await check('0.0.1');console.log('Popup preferences and reload checks passed')})().catch(e=>{console.error(e);process.exitCode=1});
