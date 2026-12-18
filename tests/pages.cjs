'use strict';
// Synthetic pages only. No browser, site requests, real accounts or storage.
const {JSDOM}=require('jsdom'),fs=require('node:fs'),path=require('node:path');
const source=['dictionary.js','content.js'].map(name=>fs.readFileSync(path.join(__dirname,'../Enhanced',name),'utf8')).join('\n');
const later=ms=>new Promise(done=>setTimeout(done,ms));
const runs=[
 ['/editor','All',`
 <h1 id="a">Start with an image</h1><p id="b">What will you make from this image?</p>
 <input type="url" id="c" placeholder="Paste an image link" value="https://example.invalid/All">
 <button id="d">Add Image</button><button id="e">All</button><button id="f">Liked</button>
 <button id="g">Previous Sessions</button><p id="h">Your recent generations</p>
 <div class="job-card"><span data-keep>Liked</span></div>`,
 {a:[/先选/],b:[/这张图/],c:[/图片链接/,/网址/,'placeholder'],d:[/添加图片/,/链接框/],e:[/全部/,/最近/],f:[/喜欢/,/最近/],g:[/会话/,/编辑/],h:[/作品/]}],
 ['/moodboards/x','Add from creations',`
 <input data-keep title="Rename" value="Moodboard #2">
 <button><span id="a">Add from link</span><span id="b">Add images from around the web to your moodboard.</span></button>
 <button><span id="c">Upload Images</span><span id="d">Upload images from your computer to add to your moodboard.</span></button>
 <button><span id="e">Add from creations</span><span id="f">Select images from your creations to add to your moodboard.</span></button>
 <div id="g">Drop images over this page or</div><span id="h">click here to select from your creations</span>
 <div class="noScrollbar"><span id="i">You've reached the end</span></div>
 <h1 class="truncate" data-keep>Add from creations</h1>`,
 {a:[/链接/,/OK.*Cancel/],b:[/情绪板/,/OK.*Cancel/],c:[/上传/],d:[/上传|电脑/,/设备|电脑/],e:[/作品/],f:[/作品/,/作品/],g:[/拖/],h:[/作品/],i:[/末尾|到底|全部结果/]}],
 ['/jobs/x','Rerun',`
 <div class="tooltip-hint" role="group" aria-label="Rerun"><div class="tooltip-trigger"><span id="a">Rerun</span></div></div>
 <button id="b" aria-label="Add reference image"></button>
 <button id="c" aria-expanded="true">Animate</button><div class="flex flex-col gap-3">
 <textarea id="d" placeholder="Describe the animation…">Animate</textarea>
 <button id="e">High</button><button id="f">Animate</button></div>
 <div class="group/promptText"><span data-keep>Animate</span></div>
 <div class="whitespace-pre-wrap" data-keep>Rerun</div>
 <button aria-label="Copy prompt"><span data-keep class="select-text">Rerun</span></button>`,
 {a:[/重|再/],b:[/参考/,null,'aria-label'],c:[/视频/,/展开/],d:[/描述/,false,'placeholder'],e:[/高/,/运动|动作|动态/],f:[/视频/,/提交/]}],
 ['/account','Standard',`
 <h2 id="a">Choose the plan that works for you</h2>
 <span id="b">Standard</span><button id="c">Buy more Fast hours</button><div id="d">Remaining Fast hours:</div>
 <span id="e">Unlimited video in Relax mode</span><button id="f">Can I cancel my subscription?</button>
 <span id="g">12 simultaneous Fast video jobs</span>
 <a href="/@fixture-creator" data-keep>Basic</a><span class="user-name" data-keep>Standard</span>
 <div id="accountButton"><span>Pro</span></div>`,
 {a:[/套餐/],b:[/Standard.*标准/,/视频/],c:[/快速/,/60/],d:[/剩余/],e:[/标清/,/高清.*快速/],f:[/取消/,/续|取消/],g:[/12.*视频/]}],
 ['/surveys','Accept',`
 <h2 id="a">Survey Background and Consent</h2><button id="b">Accept</button><button id="c">Reject</button>
 <span id="d">to subscribers</span><p id="e">By clicking the "Accept" button below, you consent to us using the information that you provide in this survey. Thank you for your participation.</p>`,
 {a:[/知情/],b:[/同意/,/允许/],c:[/拒绝/,/不同意/],d:[/订阅/],e:[/同意/]}],
 ['/ideas','Submit Ideas',`
 <button id="a">Submit Ideas</button><button id="b">Vote on Ideas</button><button id="c">Assign 7 points to continue</button>
 <textarea id="d" placeholder="Write your submission here...">Submit Ideas</textarea>
 <table><thead><tr><th id="e">Score</th><th id="f">Idea</th></tr></thead>
 <tbody><tr data-idea-id="x"><td data-keep>Score</td><td data-keep>Submit Ideas</td></tr></tbody></table>
 <article data-idea-id="y"><p data-keep>Idea</p><span data-keep>Settings</span></article>`,
 {a:[/建议/],b:[/投票/],c:[/7.*继续/],d:[/提案/,false,'placeholder'],e:[/得分/],f:[/提案/]}],
 ['/tasks','Fast',`
 <button id="a">View completed surveys</button><a href="/surveys"><span id="b">Demographic survey</span>
 <span id="c">Earn</span><span id="d">Fast</span><span id="e">Hours!</span></a>
 <button id="f">Fast</button><a href="/personalize/x"><span id="g">Rank Image Aesthetics</span></a>`,
 {a:[/问卷/],b:[/调查/],c:[/获/],d:[/快速/,/算力/],e:[/时长/],f:[/快速/,/模式|任务|优先安排生成/],g:[/审美|评分|排名|排序|选择偏爱/]}],
 ['/folders','Share',`
 <div role="menu"><button role="menuitem" id="a">Share</button><button role="menuitem" aria-haspopup="menu" id="b">Move to</button>
 <button role="menuitem" id="c">Download</button></div>
 <div role="dialog"><h2 id="d">Share “Settings”</h2>
 <input role="combobox" id="e" placeholder="Add people by username" value="Share"><select id="f" aria-label="Role"></select>
 <button id="g">Add</button><div id="h">Only people you add</div><div id="i">Anyone with the link can view</div>
 <a href="/@fixture-creator" data-keep>Share</a></div>`,
 {a:[/共享文件夹/,/文件夹/],b:[/移动/,/文件夹/],c:[/下载文件夹/,/文件夹/],d:[/共享.*Settings/],e:[/用户名/,/用户|成员/,'placeholder'],f:[/角色/,/查看者/,'aria-label'],g:[/添加成员/],h:[/添加/],i:[/链接/]}]
];
let count=0, failures=0;
async function run([route,name,html,checks]){
 const common=`
 <button data-prompt data-keep>${name}</button><div contenteditable="true"><span data-keep>${name}</span></div>
 <span data-profile-name data-keep>${name}</span><span data-folder-name data-keep>${name}</span>
 <span data-moodboard-name data-keep>${name}</span><div data-custom-name data-keep>${name}</div>
 <div class="rail-folders"><a href="/folders/sample" data-keep>${name}</a></div>
 <span data-user-content data-keep>Settings</span><span data-author data-keep>Settings</span>
 <span data-username data-keep>${name}</span><span data-user-name data-keep>${name}</span>
 <span data-caption data-keep>${name}</span><span data-personalization-name data-keep>${name}</span>
 <span class="profile-name" data-keep>${name}</span>
 <input value="${name}" data-keep><textarea data-keep>${name}</textarea>`;
 const dom=new JSDOM('<!doctype html><body><main>'+html+common+'</main></body>',{url:'https://www.midjourney.com'+route,pretendToBeVisual:true,runScripts:'outside-only'});
 const w=dom.window,d=w.document,id=s=>d.getElementById(s);
 const check=(ok,where,got)=>{count++;if(!ok){failures++;console.error('FAIL',route,where,JSON.stringify(got)?.slice(0,160));}};
 try{
  const timer=w.setTimeout.bind(w);
  w.setTimeout=(fn,n,...args)=>timer(fn,Math.max(1,n/50),...args);
  if(!('innerText' in w.HTMLElement.prototype))Object.defineProperty(w.HTMLElement.prototype,'innerText',{get(){return this.textContent}});
  const vals=[...d.querySelectorAll('input,textarea')].map(x=>[x,x.value]);
  const keep=[...d.querySelectorAll('[data-keep]')].map(x=>[x,x.textContent]);
  const initial=d.querySelector('main').innerHTML;
  w.eval(source);
  const ui=id('mjcn-local-ui').shadowRoot,tip=ui.getElementById('tip'),toggle=k=>ui.getElementById(k).click();
  const hover=async el=>{el.dispatchEvent(new w.MouseEvent('mouseover',{bubbles:true}));await later(13);return tip.hidden?'':tip.querySelector('p').textContent;};
  function invariant(stage){
   for(const [el,v] of vals)check(el.value===v,stage+' value '+v,el.value);
   for(const [el,v] of keep)check(el.textContent===v,stage+' protected '+el.outerHTML.slice(0,80),v);
  }
  const read=k=>checks[k][2]?id(k).getAttribute(checks[k][2]):id(k).textContent;
  const keys=Object.keys(checks),first=keys[0],firstCN=read(first);
  const simple=d.querySelector('main').innerHTML;
  invariant('CN');
  for(const k of keys){
   const [label,help]=checks[k];
   check(label.test(read(k)),k+' label '+label,read(k));
   if(help!==false){const actual=await hover(id(k));check(actual.length>8&&/[一-龥]/.test(actual)&&(!help||help.test(actual)),k+' hint '+String(help||''),actual);}
  }
  for(const [el] of keep){const text=await hover(el);check(!text,'unexpected hint '+el.outerHTML.slice(0,80),text);}
  const firstHint=await hover(id(first));
  toggle('traditional');invariant('TW');
  const tc=read(first),tcHelp=await hover(id(first));
  check(/[一-龥]/.test(tc)&&tcHelp.length>8&&(tc!==firstCN||tcHelp!==firstHint),'traditional',[tc,tcHelp]);
  toggle('hints');check(!await hover(id(first)),'hints off');
  toggle('enabled');invariant('disabled');
  check(d.querySelector('main').innerHTML===initial,'exact English restore');
  toggle('traditional');toggle('enabled');toggle('hints');invariant('re-enabled');
  check(d.querySelector('main').innerHTML===simple,'exact CN restore');
  check(await hover(id(first))===firstHint,'hint restore');
  const late=d.createElement('button');late.textContent='Settings';d.querySelector('main').append(late);await later(55);
  check(/设置/.test(late.textContent),'late UI',late.textContent);
  late.setAttribute('data-user-content','');late.textContent=name;await later(55);
  check(late.textContent===name&&!await hover(late),'reused for user content',late.outerHTML);
 }finally{w.close();}
}
(async()=>{for(const c of runs)await run(c);console.log({routes:runs.length,count,failures});if(failures)process.exitCode=1;})().catch(err=>{console.error(err);process.exitCode=1;});
