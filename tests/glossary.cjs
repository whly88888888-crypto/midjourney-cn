const fs=require('fs'),{JSDOM}=require('jsdom'),assert=require('node:assert/strict');
const src=fs.readFileSync('Enhanced/dictionary.js','utf8');
const list=JSON.parse(src.split('const MJ_CN_UI = ')[1].trim().slice(0,-1));
const dom=new JSDOM('<main class="group/app-layout flex w-full select-text"><section id="units" role="menu" aria-label="Menu"></section></main>',{url:'https://www.midjourney.com/explore',pretendToBeVisual:true,runScripts:'outside-only'});
try{
const {window:w}=dom,doc=w.document,m=doc.getElementById('units'),buttons=[];
let fireAfterDelay;const native=w.setTimeout.bind(w);
w.setTimeout=(fn,n,...rest)=>{if(n===235){fireAfterDelay=fn;return 83201}return native(fn,n,...rest)};
for(let entry of list){
 const btn=doc.createElement('button'),label=doc.createElement('span');
 btn.setAttribute('role','menuitem');label.textContent=entry[0];
 if(entry[0].startsWith('--'))label.className='text-transparent';
 btn.append(label);m.append(btn);buttons.push({btn,label,entry});
}
w.eval(src+'\n'+fs.readFileSync('Enhanced/content.js','utf8'));
const tip=doc.getElementById('mjcn-local-ui').shadowRoot.querySelector('#tip');
let missing=[],diff=[],noraw=0,wrongText=[];
for(let {btn,label,entry:r} of buttons){
 fireAfterDelay=null;
 label.dispatchEvent(new w.MouseEvent('mouseover',{bubbles:true}));
 if(fireAfterDelay)fireAfterDelay();
 let actual=tip.querySelector('p').textContent;
 if(tip.hidden||!/[一-龥]/.test(actual))missing.push(r[0]);else if(actual!==r[2])diff.push(r[0]);
 if(r[0].startsWith('--')){if(label.textContent!==r[0])noraw++}
 else if(label.textContent.trim()!==r[1].trim())wrongText.push(r[0]);
 label.dispatchEvent(new w.MouseEvent('mouseout',{bubbles:true}));
}
console.log({total:buttons.length,missing:missing.slice(0,14),missingCount:missing.length,contextVariants:diff.slice(0,8),variantCount:diff.length,changedRawFlags:noraw,wrongText});
assert.equal(noraw,0);assert.equal(wrongText.length,0);assert.equal(missing.length,0);
}finally{dom.window.close()}
