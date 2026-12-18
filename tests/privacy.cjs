'use strict';
const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('node:assert/strict');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const d=new JSDOM('<body><main><button aria-label="Use full prompt" class="cursor-prompt-pick" id="reusePrompt"></button><div class="group/promptText"><p id="literal">Create</p></div><button id="params"><span class="text-transparent">--<span>stylize</span> 250</span><span>Stylize</span></button><button aria-label="Copy prompt"><span id="select" class="select-text">Settings</span></button><div role="dialog" aria-label="Profiles"><div role="option"><span class="truncate" id="profile">Styles</span></div></div><a href="/folders/123">Styles</a><h1 id="title" class="truncate">Create</h1><div id="count"><button>  Styles (2)  </button><button>  New  folder: 4 </button></div><button id="reuse">Edit</button><button id="reuse2">Create</button><div id="composer-pill-listbox"><div class="pointer-events-none"><span id="ph">What would you like to imagine?</span><span id="typed">Edit</span></div></div><div class="group/profile-row"><button role="checkbox"><span class="truncate" id="pn">Styles</span><span class="rounded-full" id="badge">Global</span></button></div><div id="pro" role="tooltip"><span>--chaos</span></div><div role="toolbar"><button id="hover">Stylize</button></div><input type="text" id="edit" value="Style Creator" placeholder="Search profiles"></main></body>',{url:'https://www.midjourney.com/folders/123',runScripts:'outside-only',pretendToBeVisual:true});
try{
const w=d.window, doc=w.document, get=id=>doc.getElementById(id);
w.eval(['dictionary','content'].map(x=>fs.readFileSync('Enhanced/'+x+'.js','utf8')).join('\n'));
await delay(60);
let fails=0,tests=0;
function eq(x,y){tests++;if(x!==y){console.log('FAIL',x,'expected',y);fails++}}
for(const [id,name] of Object.entries({select:'Settings',profile:'Styles',title:'Create',typed:'Edit',ph:'你想生成怎样的画面？',pn:'Styles',badge:'全局',pro:'--chaos',reuse:'编辑',reuse2:'创建'}))eq(get(id).textContent,name);
eq(get('count').textContent,'  风格 (2)    新建文件夹: 4 ');
eq(get('edit').value,'Style Creator');
eq(get('reusePrompt').getAttribute('aria-label'),'使用完整提示词');
eq(get('literal').textContent,'Create');eq(get('params').textContent,'--stylize 250Stylize');
get('reuse').className='prompt-text';get('reuse2').setAttribute('data-folder-name','');
await delay(65);
eq(get('reuse').textContent,'Edit');eq(get('reuse2').textContent,'Create');
const sr=get('mjcn-local-ui').shadowRoot;get('hover').dispatchEvent(new w.MouseEvent('mouseover',{bubbles:true}));await delay(365);eq(sr.getElementById('tip').hidden,false);eq(sr.querySelector('#tip p').textContent.includes('调高'),true);
sr.getElementById('enabled').click();await delay(30);eq(get('hover').textContent,'Stylize');eq(get('typed').textContent,'Edit');
sr.getElementById('enabled').click();await delay(40);eq(get('hover').textContent,'风格化强度');
sr.getElementById('traditional').click();await delay(30);eq(get('hover').textContent,'風格化強度');eq(get('pn').textContent,'Styles');
console.log('Extra privacy tests',tests-fails,'/',tests);assert.equal(fails,0)
}finally{d.window.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
