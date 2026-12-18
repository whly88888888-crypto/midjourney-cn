'use strict';
// Synthetic DOM only. Does not read an active browser or execute any build step.
const {JSDOM}=require('jsdom'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const sleep=ms=>new Promise(done=>setTimeout(done,ms));
const fixture=`<!doctype html><html lang="en"><body>
 <nav>
  <button id="accountButton" aria-label="My account"><span id="nick">Settings</span><svg><path id="accountIcon"/></svg></button>
  <a href="/organize?view=all" id="plain"><svg><path id="plainIcon"/></svg></a>
  <a href="/folders/fixturename" id="private">Edit</a>
  <a href="/profiles/fixture" id="privateProfile">设置</a>
  <a href="/explore" id="link"><svg><path id="linkIcon"/></svg><span>Explore</span></a>
 </nav>
 <div role="menu">
  <button role="menuitem" aria-haspopup="menu"><i><svg><path id="expand"/></svg></i><strong>Account settings</strong></button>
  <div role="menuitemcheckbox" id="box" aria-label="Autoplay videos" tabindex="0"><svg><path id="boxSvg"/></svg></div>
  <span id="detailLab">Chaos</span>
  <span id="unitLab">25</span>
  <button aria-labelledby="unitLab detailLab" id="iconOnly"><svg><path id="ariaIcon"/></svg></button>
  <div role="menuitem" id="before"><span>设置</span></div>
  <button id="compound"><span>Style</span> <span>Creator</span></button>
  <button id="unknown">Unknown test label</button>
  <button id="delay"></button>
  <button id="react">Create</button>
  <button id="top" aria-describedby="brief">Stylize</button>
  <button id="desc" aria-describedby="descName"></button>
  <span id="descName">Weird</span>
  <button id="meta" data-tooltip-content="Log out"><svg></svg></button>
  <button id="seo" aria-description="My Account"></button>
  <div id="combo" role="combobox" aria-activedescendant="fast"></div>
  <div role="listbox" aria-label="Speed"><div role="option" id="fast">Fast</div><div role="option" id="slow">Relax</div></div>
  <div role="listbox" aria-label="Version"><div role="option" id="model">9</div></div>
  <input type="range" aria-label="Stylize" id="styleRange" value="35">
  <input type="range" aria-labelledby="unitLab detailLab" id="chaosRange" value="20">
  <label for="weirdRange">Weird</label><input type="range" id="weirdRange">
  <div class="tooltip-hint"><div role="slider" aria-label="Stylize"></div><output id="styleValue">100</output></div>
  <button id="styleChip"><span class="text-transparent">--<span>stylize</span> 250</span><span id="chipNumber">250</span></button>
  <div class="gen-pill"><span class="text-transparent">--motion high</span><span id="chipHigh">high</span></div>
  <div role="dialog"><button id="nested" role="menuitemradio"><span><span>Personalization</span></span></button></div>
  <button aria-label="Copy prompt" id="copy"><span class="select-text" id="literal">Edit</span><svg><path id="copyIcon"/></svg></button>
  <div role="dialog" aria-label="Profiles"><div role="option"><span class="truncate" id="customOption">Settings</span></div></div>
  <button id="customName" data-profile-name="1">Settings</button>
  <button id="customBoard" data-moodboard-name="1">Settings</button>
  <div class="group/profile-row"><div role="checkbox"><span class="truncate" id="userLabel">Fast</span><svg id="profileMark"></svg></div></div>
  <div id="prose" class="prompt-text"><button id="promptAction">Settings</button></div>
  <div contenteditable="true"><span id="entry">Settings</span></div>
  <textarea id="editable">Settings</textarea>
  <input id="query" value="Styles">
  <div id="comment" data-user-content><button id="commentButton" aria-label="Save">Settings</button></div>
  <span id="plainUser" data-custom-name>风格</span>
 </div>
 <div id="brief" role="tooltip">Stylize</div>
 <div role="tooltip" id="other">这个说明来自另一个按钮，测试它能否错误地阻止新出现的讲解。</div>
</body></html>`;
(async()=>{
 const dom=new JSDOM(fixture,{url:'https://www.midjourney.com/explore',pretendToBeVisual:true,runScripts:'outside-only'});
 let pass=0, fails=[];
 try{
  const {window:w}=dom,doc=w.document,el=id=>doc.getElementById(id);
  const normal=w.setTimeout.bind(w);
  w.setTimeout=(fn,n,...rest)=>normal(fn,Math.max(1,n*0.05),...rest);
  for (const id of ['other','brief']) el(id).getClientRects=()=>[{left:1,top:2,right:80,bottom:30,width:79,height:28}];
  let clickSeen=false,keySeen=false;
  el('box').addEventListener('click',()=>{clickSeen=true;});
  doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)keySeen=true;});
  w.eval([read('../Enhanced/dictionary.js'),read('../Enhanced/content.js')].join('\n'));
  await sleep(15);
  const root=el('mjcn-local-ui').shadowRoot, tip=root.getElementById('tip');
  const title=()=>tip.querySelector('.zh').textContent;
  const text=()=>tip.querySelector('p').textContent;
  const out=()=>tip.hidden?'隐藏':title()+' '+text();
  const check=(name,ok,actual)=>{if(ok)pass++;else{fails.push(name);console.error('FAIL',name,actual??out());}};
  const fire=(id,event='mouseover')=>el(id).dispatchEvent(new (event.startsWith('focus')?w.FocusEvent:w.MouseEvent)(event,{bubbles:true,cancelable:true}));
  const hover=async(id,match,event='mouseover')=>{
   fire(id,event); await sleep(42);
   check(id+' '+event+' '+(match||'应隐藏'),match?(!tip.hidden&&match.test(title())&&text().length>8&&/[\u3400-\u9fff]/.test(text())):tip.hidden);
  };
  await hover('top',/风格化/);el('other').getClientRects=()=>[];
  await hover('accountIcon',/账号|账户/);check('不显示账号内容',!out().includes('Settings')&&el('nick').textContent==='Settings');
  await hover('plainIcon',/整理/);await hover('linkIcon',/探索/);
  await hover('expand',/账号设置|账户设置/);await hover('boxSvg',/自动播放/);
  await hover('ariaIcon',/差异/);await hover('before',/设置/);
  await hover('compound',/风格创建|风格生成/);
  await hover('desc',/奇异/);await hover('meta',/退出/);await hover('seo',/账号|账户/);
  await hover('fast',/快速/);await hover('model',/V9|版本/);
  await hover('combo',/快速/,'focusin');el('combo').setAttribute('aria-activedescendant','slow');await sleep(45);
  check('键盘切换活动选项',!tip.hidden&&/放松/.test(title()));
  await hover('styleRange',/风格化/,'focusin');await hover('chaosRange',/差异/);
  await hover('weirdRange',/奇异/);await hover('styleValue',/风格化/);
  await hover('chipNumber',/风格化/);await hover('chipHigh',/运动/);
  check('参数内容原样保留',el('styleChip').textContent==='--stylize 250250'&&el('styleRange').value==='35');
  await hover('nested',/个性化/);await hover('copyIcon',/复制/);
  for(const id of ['literal','customOption','customName','customBoard','userLabel','private','privateProfile','promptAction','entry','editable','query','commentButton','plainUser','unknown']) await hover(id,null);
  await hover('delay',null);el('delay').innerHTML='<span>Attachments</span>';await sleep(54);
  check('指针未动，菜单后到',!tip.hidden&&/附件|附加|参考/.test(title()));
  await hover('react',/创建/);el('react').textContent='Edit';await sleep(54);
  check('React 重用元素',!tip.hidden&&/编辑/.test(title()));
  el('react').setAttribute('data-user-content','');await sleep(54);check('动态保护',tip.hidden);
  await hover('box',/自动播放/,'focusin');
  const esc=new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});el('box').dispatchEvent(esc);
  await sleep(52);check('Esc 关闭且未阻止网站处理',tip.hidden&&keySeen);
  el('box').click();check('事件正常传给网站',clickSeen);
  await hover('top',/风格化/);el('top').remove();await sleep(54);check('目标消失不残留',tip.hidden);
  root.getElementById('hints').click();await hover('fast',null);root.getElementById('hints').click();
  root.getElementById('enabled').click();await hover('fast',/快速/);
  check('关闭翻译后英文未改',el('fast').textContent==='Fast');
  root.getElementById('traditional').click();await hover('styleRange',/風格化/);
  console.log('Hover simulation',pass+'/'+(pass+fails.length), 'failed',fails.length);if(fails.length)process.exitCode=1;
 }finally{dom.window.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
