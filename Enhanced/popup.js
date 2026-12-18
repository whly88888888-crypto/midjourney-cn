'use strict';
// Chrome loads the popup from disk even before the updated content scripts are active.
const label=document.getElementById('version');
const installed=chrome.runtime.getManifest().version;
const bundled=label.textContent.trim();
label.textContent=installed;
const reload=document.getElementById('reloadSelf');
const choices=[...document.querySelectorAll('input[type="checkbox"]')];
const notice=document.getElementById('notice');
let pending=0,failed=false,started=false;
if(installed!==bundled){
  reload.textContent='加载本地更新 '+bundled;
  reload.addEventListener('click',event=>{
    if(!event.isTrusted||started||pending||failed)return;
    started=true;
    reload.disabled=true;
    for(const box of choices)box.disabled=true;
    chrome.runtime.reload();
  });
  document.getElementById('upgrade').hidden=false;
}
(async()=>{
  for(const input of choices)input.disabled=true;
  const options={enabled:true,hints:true,traditional:false,...(await chrome.storage.local.get('mjCN6')).mjCN6};
  let save=Promise.resolve();
  for(const input of choices){
    input.checked=options[input.id];
    input.disabled=started;
    input.addEventListener('change',()=>{
      options[input.id]=input.checked;
      const next={...options};
      ++pending;
      reload.disabled=true;
      save=save.then(()=>chrome.storage.local.set({mjCN6:next})).then(()=>{
        failed=false;
        notice.textContent='';
      },()=>{
        failed=true;
        notice.textContent='设置未保存，请重新选择后再加载。';
      }).finally(()=>{
        --pending;
        reload.disabled=!!pending||failed||started;
      });
    });
  }
})().catch(()=>{notice.textContent='无法读取设置。请关闭后重新打开插件。'});
