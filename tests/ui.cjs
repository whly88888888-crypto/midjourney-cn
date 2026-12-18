'use strict';
// Run from MidjourneyCN with: node tests/ui.cjs
// Synthetic data only. No live page, account, cookies, browser process or network required.
const {JSDOM, VirtualConsole} = require('jsdom');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../Enhanced');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const failures = [], reports = new Map(), errors = [], traffic = [];
const verbose = process.argv.includes('--verbose');
const ticks = ms => new Promise(resolve => setTimeout(resolve, ms));
function expect(group, name, actual, desired) {
  const ok = desired instanceof RegExp ? desired.test(String(actual ?? '')) : desired === actual;
  const counts = reports.get(group) || [0,0];
  counts[Number(ok)]++;
  reports.set(group,counts);
  const line = group+' / '+name+'   期望 '+String(desired)+'   实际 '+JSON.stringify(actual);
  if (verbose || !ok) console[ok ? 'log' : 'error']((ok ? '✓ ' : '✗ ')+line);
  if (!ok) failures.push(line);
}
const vc = new VirtualConsole();
vc.on('jsdomError', err => errors.push(String(err.cause?.stack || err.stack || err)));
const markup = `<!doctype html><html lang="en"><head><title>Explore</title></head><body>
<nav>
  <a id="navExplore" href="/explore">Explore</a>
  <a id="navCreate" href="/imagine">Create</a>
  <a id="navEdit" href="/editor">Edit</a>
  <a id="navStyle" href="/style-creator">Style Creator</a>
  <a id="navPersonalize" href="/personalize">Personalize</a>
  <a id="navFolders" href="/folders">Folders</a>
  <button id="addFolder" aria-label="New folder"><span>New folder</span></button>
  <a href="/folders/sample-item" id="folderLink" title="Edit"><span>Create</span></a>
  <a href="/profiles/sample-item" id="profileLink">Styles</a>
  <a href="/@fixture-artist" id="authorLink">Settings</a>
</nav>
<main>
  <div role="toolbar" aria-label="Actions">
    <button id="image">Image</button>
    <button id="attachments" aria-label="Attachments"><span>Attachments</span><svg></svg></button>
    <button id="styles">Styles</button>
    <button id="personalization">Personalization</button>
    <button id="settings" title="Settings">Settings</button>
    <button id="switchable"><span>Explore</span></button>
    <button id="controlAction">View</button>
    <button id="unmatched">Discovering unique goldfish</button>
    <button id="blankButton" aria-label="Search"><svg></svg></button>
  </div>
  <section>
    <input id="inputPrompt" aria-label="Prompt" value="Explore" placeholder="What would you like to imagine?">
    <textarea id="longPrompt">Settings</textarea>
    <input id="nameEditor" type="text" value="Close">
    <div id="editor" contenteditable="true"><span>Create</span></div>
    <div id="richEditor" contenteditable="plaintext-only">Styles</div>
    <div id="textbox" role="textbox"><span>Image</span></div>
    <div id="promptBar" role="listbox" aria-label="Prompt parameters">
      <div contenteditable="true" aria-label="Prompt" id="promptText"><span>Image</span></div>
    </div>
    <div id="saved" data-testid="prompt-text"><span>Explore</span></div>
    <div id="description" class="prompt"><span>Personalization</span></div>
    <div id="longText" class="prompt-text">Create mountain landscapes --ar 4:3 --stylize 500</div>
    <a id="assetLink" href="/jobs/sample-item"><span>Settings</span></a>
    <img id="userImg" alt="Settings">
    <section class="folder-card"><span class="folder-name" id="folderName">Styles</span></section>
    <button data-testid="profile-name" id="profileName">Search</button>
    <button class="moodboard-name" id="boardName">Image</button>
    <button data-testid="user-name" id="userName">Create</button>
    <span data-testid="username" id="username">Edit</span>
    <span class="user-content" id="custom">Speed</span>
    <span data-testid="post-content" id="post">New folder</span>
    <article><p class="message-content" id="message">New profile</p></article>
    <div data-testid="comment-body" id="comment">Save</div>
    <figure><figcaption id="caption">Create</figcaption></figure>
    <pre id="pre">Create</pre><code id="code">Images</code>
    <a id="url" href="https://example.invalid/Create">https://example.invalid/Create</a>
  </section>
  <div id="dynamic"></div>
</main>
</body></html>`;
const dom = new JSDOM(markup, {
  url:'https://www.midjourney.com/explore', runScripts:'outside-only', pretendToBeVisual:true, virtualConsole:vc
});
const w = dom.window, doc = w.document, by = id => doc.getElementById(id);
const text = id => by(id)?.textContent?.trim();
const attr = (id,key) => by(id)?.getAttribute(key);
const translated = (id,pat,group='界面') => expect(group,id,text(id),pat);
const unchanged = (id,value) => expect('内容保护',id,text(id),value);
const callsignal = {addListener(){},removeListener(){},hasListener(){return false;}};
const store = Object.create(null);
const answer = (v,cb) => { if(typeof cb === 'function') w.queueMicrotask(()=>cb(v)); else return Promise.resolve(v); };
const local = {
  get(k,cb){
    const keys = typeof k==='string' ? [k] : Array.isArray(k) ? k : k ? Object.keys(k) : Object.keys(store);
    const obj = k && !Array.isArray(k) && typeof k==='object' ? {...k} : {};
    for (const key of keys) if (key in store) obj[key]=store[key];
    return answer(obj,cb);
  },
  set(v,cb){Object.assign(store,v);return answer(undefined,cb);},
  remove(k,cb){for(const key of [k].flat())delete store[key];return answer(undefined,cb);},
  onChanged:callsignal
};
let manifest;
w.chrome = {storage:{local,sync:local,onChanged:callsignal},
  runtime:{id:'synthetic-extension',getManifest:()=>manifest, getURL:name=>'chrome-extension://synthetic-extension/'+name,onMessage:callsignal}};
w.matchMedia ??= q=>({matches:false,media:q,addEventListener(){},removeEventListener(){}});
w.ResizeObserver ??= class { observe(){} unobserve(){} disconnect(){} };
if (!('isContentEditable' in w.HTMLElement.prototype)) Object.defineProperty(w.HTMLElement.prototype,'isContentEditable',{
  get(){const p=this.closest('[contenteditable]');return !!p && p.getAttribute('contenteditable')!=='false';}
});
if (!('innerText' in w.HTMLElement.prototype)) Object.defineProperty(w.HTMLElement.prototype,'innerText',{
  get(){return this.textContent;},set(t){this.textContent=t;}
});
w.fetch = async (...args)=>{traffic.push('fetch');throw new Error('Unexpected network request');};
w.XMLHttpRequest.prototype.send = ()=>{traffic.push('xhr');};
w.navigator.sendBeacon = ()=>{traffic.push('beacon');return false;};
w.WebSocket = class {constructor(){traffic.push('ws');}};
w.addEventListener('error',e=>errors.push(e.message));
const allTests = async () => {
  const fixtureOnly = process.argv.includes('--fixture');
  if (!fixtureOnly) {
    manifest = JSON.parse(read('manifest.json'));
    const files = manifest.content_scripts[0].js;
    if (!files.length) throw new Error('No content scripts to exercise');
    for(const f of files) new vm.Script(read(f),{filename:f}).runInContext(dom.getInternalVMContext(), {timeout:3500});
  }
  await ticks(210);
  for(const [id,re] of [
    ['navExplore',/探索|浏览/],['navCreate',/创建|创作|生成/],['navEdit',/编辑/],
    ['navPersonalize',/个性化/],['navStyle',/风格|样式/],['navFolders',/文件夹/],['addFolder',/文件夹/],
    ['image',/图/],['attachments',/附件|参考图|附加/],['styles',/风格|样式/],
    ['personalization',/个性化/],['settings',/设置/],['switchable',/探索|浏览/]
  ]) translated(id,re);
  expect('属性','图标按钮 aria-label',attr('blankButton','aria-label'),/搜|查找/);
  expect('属性','提示词框 placeholder',attr('inputPrompt','placeholder'),/\p{Script=Han}/u);
  expect('属性','设置 title',attr('settings','title'),/设置/);
  expect('属性','导航 URL',attr('navCreate','href'),'/imagine');
  expect('属性','作品链接',attr('assetLink','href'),'/jobs/sample-item');
  expect('属性','未知文本',text('unmatched'),'Discovering unique goldfish');
  expect('内容保护','原始输入框值',by('inputPrompt').value,'Explore');
  expect('内容保护','原始 textarea.value',by('longPrompt').value,'Settings');
  expect('内容保护','名称编辑框',by('nameEditor').value,'Close');
  expect('内容保护','用户图片 alt',attr('userImg','alt'),'Settings');
  expect('内容保护','文件夹 title',attr('folderLink','title'),'Edit');
  for (const [id,value] of Object.entries({
    longPrompt:'Settings',editor:'Create',richEditor:'Styles',textbox:'Image',promptText:'Image',saved:'Explore',
    description:'Personalization',longText:'Create mountain landscapes --ar 4:3 --stylize 500',
    folderLink:'Create',profileLink:'Styles',authorLink:'Settings',assetLink:'Settings',folderName:'Styles',
    profileName:'Search',boardName:'Image',userName:'Create',username:'Edit',custom:'Speed',post:'New folder',
    message:'New profile',comment:'Save',caption:'Create',pre:'Create',code:'Images',url:'https://example.invalid/Create'
  })) unchanged(id,value);
  const oldNode = by('switchable').querySelector('span').firstChild;
  oldNode.nodeValue='Create';
  by('editor').firstChild.textContent='Save';
  by('inputPrompt').value='Styles';
  by('inputPrompt').dispatchEvent(new w.Event('input',{bubbles:true}));
  by('dynamic').innerHTML=`<div role="dialog">
    <h2 id="pTitle">Personalization</h2>
    <button id="defaultProfile"><span id="house">Midjourney house style</span><span id="when">Used when no profile is selected</span></button>
    <button id="newProfile">New profile</button><input id="searchProfile" placeholder="Search profiles">
    <button id="previewAll">Preview all</button><span id="vProfile">V8.2/V9 profiles</span>
    <div role="option" data-testid="profile-name" id="optionName">New profile</div>
    <button id="stylize">Stylize</button><button id="relax">Relax</button><button id="fast">Fast</button>
    <button id="chaos">Chaos</button><button id="weird">Weird</button>
    <div id="later" data-testid="prompt-text"><span>Edit</span></div>
  </div>`;
  await ticks(220);
  for(const [id,re] of [
    ['switchable',/创建|创作|生成/],['pTitle',/个性化/],['house',/风格|样式/],['when',/未|没有|默认|不选/],
    ['newProfile',/新建|创建|新增/],['previewAll',/预览|全部/],['vProfile',/档案|配置|资料|偏好/],
    ['stylize',/风格|艺术/],['relax',/放松|慢速|休闲|宽松|低速|节省|排队/],['fast',/快/],['chaos',/变化|多样|随机|混乱|差异/],['weird',/怪|奇|独特|另类|偏离/]
  ]) translated(id,re,'动态弹窗');
  expect('动态弹窗','搜索框',attr('searchProfile','placeholder'),/搜|查找/);
  unchanged('later','Edit');
  unchanged('optionName','New profile');
  unchanged('editor','Save');
  expect('内容保护','输入中',by('inputPrompt').value,'Styles');
  expect('动态弹窗','原文本节点未被替换',oldNode===by('switchable').querySelector('span').firstChild,true);
  by('switchable').querySelector('span').replaceChildren(doc.createTextNode('Settings'));
  by('dynamic').querySelector('[role=dialog]').remove();
  by('blankButton').setAttribute('aria-label','New folder');
  await ticks(220);
  translated('switchable',/设置/,'重渲染');
  expect('重渲染','aria-label 更新',attr('blankButton','aria-label'),/文件夹/);
  expect('重渲染','弹窗已关闭',!!by('house'),false);
  expect('离线','模拟网络调用次数',traffic.length,0);
  expect('离线','运行时错误数量',errors.length,0);
  if(errors.length)console.error(errors.slice(0,3).join('\n'));
  for (const [group,[bad,good]] of reports)console.log(group,good+'/'+(bad+good));
  if (fixtureOnly) console.log('未载入任何扩展，用于验证翻译断言能够失败。');
  if (failures.length) {
    console.error('总失败项',failures.length);
    process.exitCode=1;
  } else console.log('合成用例均通过。网页实际布局与鼠标交互需另测。');
};
allTests().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>dom.window.close());
