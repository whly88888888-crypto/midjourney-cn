const fs=require('fs'), assert=require('node:assert/strict'), {JSDOM}=require('jsdom');
const {performance}=require('node:perf_hooks');
const delays=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
const src=fs.readFileSync('Enhanced/dictionary.js','utf8');
const db=JSON.parse(src.split('const MJ_CN_UI = ')[1].trim().slice(0,-1));
const html='<!doctype html><html><body><nav id="nav"></nav><div id="item"><button aria-label="Use full prompt" class="cursor-prompt-pick"></button><div class="group/promptBox"><div class="relative group/promptText"><div class="notranslate"><p>Use full prompt</p></div></div></div><div><button><span class="text-transparent">--<span>stylize</span> 250</span><span class="select-none opacity-80">Stylize</span></button></div><a href="/folders/34067"><span class="truncate">Image</span></a><div class="group/profile-row"><button role="checkbox"><span class="truncate">Styles</span></button></div><button class="underline underline-offset-2 text-left">New folder</button></div><div id="names"></div><div id="recent"></div></body></html>';
const dom=new JSDOM(html,{url:'https://www.midjourney.com/style-creator',pretendToBeVisual:true,runScripts:'outside-only'});
try{
 const w=dom.window,d=w.document;
 let menu=d.getElementById('nav'),examples=d.getElementById('item'),recent=d.getElementById('recent');
 let visible=db.filter(r=>!r[0].startsWith('--')&&r[0].trim()===r[0]);
 const names=d.getElementById('names');
 for(const [source] of visible){
  const b=d.createElement('button');b.textContent=source;menu.appendChild(b);
  const a=d.createElement('a');a.href='/folders/77';a.textContent=source;names.appendChild(a);
  const r=d.createElement('button');r.className='underline underline-offset-2 text-left';r.textContent=source;recent.appendChild(r);
 }
 const expected=[examples.textContent,names.textContent,recent.textContent,menu.textContent];
 const markupBefore=examples.firstElementChild.getAttribute('aria-label');
 const start=performance.now();w.eval(src+'\n'+fs.readFileSync('Enhanced/content.js','utf8'));
 const elapsed=performance.now()-start;
 await delays(130);
 const scope=d.querySelector('#mjcn-local-ui').shadowRoot,ctrl=scope.querySelector('#enabled');
 let fail=visible.filter(([en,cn],i)=>menu.children[i].textContent!==cn);
 console.log({testedMenu:visible.length,menuMisses:fail.map(x=>x[0]).slice(0,12),originals:db.length,durationInJsdom:Math.round(elapsed)});
 function same(){for(const [i,e] of [examples,names,recent].entries())assert.equal(e.textContent===expected[i],true,'Content mismatch '+i)}
 same();assert.equal(examples.firstElementChild.getAttribute('aria-label'),'使用完整提示词');ctrl.click();await delays(55);
 same();assert.equal(menu.textContent===expected[3],true);assert.equal(examples.firstElementChild.getAttribute('aria-label'),markupBefore);
 ctrl.click();await delays(55);same();
 const chip=examples.querySelector('.select-none');chip.dispatchEvent(new w.MouseEvent('mouseover',{bubbles:true}));await delays(350);assert.match(scope.getElementById('tip').textContent,/风格化/);
 console.log('Round-trip on / off / on, synthetic prompts & UI aliases, chip hover: OK');
 assert.equal(fail.length,0);
}finally{dom.window.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
