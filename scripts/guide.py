from pathlib import Path
from html import escape as esc
import json,re
root=Path(__file__).resolve().parent
def db(base):return json.loads((base/'Enhanced'/'dictionary.js').read_text().split(' = ',1)[1].strip()[:-1])
new=db(root.parent)
version=json.loads((root.parent/'Enhanced/manifest.json').read_text())['version']
entries={}
refs={
  "https://github.com/weoiquan-art/midjourney-image-generation-guide": "GitHub 中文生图指南",
  "https://github.com/pbotsaris/midjourney-skill/blob/main/midjourney-prompting/SKILL.md": "GitHub 英文教程",
  "https://github.com/midjourney/docs/blob/main/data/faq.txt": "GitHub 官方常见问题",
  "https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version": "版本兼容",
  "https://docs.midjourney.com/hc/en-us/articles/33390732264589-Creating-on-Web": "创建页的更多操作",
  "https://docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List": "参数与版本兼容",
  "https://docs.midjourney.com/hc/en-us/articles/32196176868109-Stylize": "风格化",
  "https://docs.midjourney.com/hc/en-us/articles/32099348346765-Chaos": "同批差异度",
  "https://docs.midjourney.com/hc/en-us/articles/32390120435085-Weird": "奇异度",
  "https://docs.midjourney.com/hc/en-us/articles/32634113811853-Raw": "原始模式",
  "https://docs.midjourney.com/hc/en-us/articles/32180011136653-Style-Reference": "风格参考",
  "https://docs.midjourney.com/hc/en-us/articles/41308374558221-Style-Creator": "风格创建器",
  "https://docs.midjourney.com/hc/en-us/articles/32040250122381-Inspiration-Images": "灵感图",
  "https://docs.midjourney.com/hc/en-us/articles/36285124473997-Omni-Reference": "全能参考",
  "https://docs.midjourney.com/hc/en-us/articles/48495453462797-Edit-Model": "参考图与改图",
  "https://docs.midjourney.com/hc/en-us/articles/32433330574221-Personalization": "个性化与档案",
  "https://docs.midjourney.com/hc/en-us/articles/39193335040013-Moodboards": "情绪板",
  "https://docs.midjourney.com/hc/en-us/articles/32604356340877-Seeds": "复制种子值",
  "https://docs.midjourney.com/hc/en-us/articles/32173351982093-No": "排除元素",
  "https://docs.midjourney.com/hc/en-us/articles/32176522101773-Quality": "质量参数",
  "https://docs.midjourney.com/hc/en-us/articles/35577175650957-Resolution": "草稿与重跑",
  "https://docs.midjourney.com/hc/en-us/articles/33329788681101-Legacy-Features": "V7 草稿",
  "https://docs.midjourney.com/hc/en-us/articles/31894244298125-Aspect-Ratio": "宽高比",
  "https://docs.midjourney.com/hc/en-us/articles/32197978340109-Tile": "拼接方向",
  "https://docs.midjourney.com/hc/en-us/articles/32757107922061-Repeat": "重复任务",
  "https://docs.midjourney.com/hc/en-us/articles/32804058614669-Upscalers": "放大尺寸",
  "https://docs.midjourney.com/hc/en-us/articles/32016412137741-GPU-Speed-Fast-Relax-Turbo": "速度模式与计算时长",
  "https://docs.midjourney.com/hc/en-us/articles/27870484040333-Comparing-Midjourney-Plans": "套餐与隐身",
  "https://docs.midjourney.com/hc/en-us/articles/33329329805581-Modifying-Your-Creations": "作品详情与新版编辑",
  "https://docs.midjourney.com/hc/en-us/articles/37460773864589-Video": "视频、套餐及批量用量",
  "https://docs.midjourney.com/hc/en-us/articles/32019750070669-Stealth-Mode": "隐身及公开范围",
  "https://docs.midjourney.com/hc/en-us/articles/34580542725645-Using-Folders": "文件夹与共享",
  "https://docs.midjourney.com/hc/en-us/articles/33329462451469-Organizing-Your-Creations": "作品回收站",
  "https://docs.midjourney.com/hc/en-us/articles/41117938447629-Profiles": "个人主页公开风险",
  "https://docs.midjourney.com/hc/en-us/articles/25384024738573-Canceling-Your-Subscription": "停止续费",
  "https://docs.midjourney.com/hc/en-us/articles/27870428114317-Upgrading-or-Downgrading-Your-Plan": "变更订阅等级",
  "https://docs.midjourney.com/hc/en-us/articles/32799074515213-Remix": "改词重绘",
  "https://docs.midjourney.com/hc/en-us/articles/32692978437005-Variations": "变体",
  "https://docs.midjourney.com/hc/en-us/articles/32764383466893-Editor": "旧版编辑器与新版边界",
  "https://docs.midjourney.com/hc/en-us/articles/32497889043981-Describe": "看图描述",
  "https://docs.midjourney.com/hc/en-us/articles/32570788043405-Pan": "定向扩图",
  "https://docs.midjourney.com/hc/en-us/articles/32595476770957-Zoom-Out": "缩小扩图",
  "https://docs.midjourney.com/hc/en-us/articles/32794723105549-Vary-Region": "局部重绘"
}
refs['https://github.com/Reasonofmoon/midjourney-camera-lens-guide']='镜头、光线和构图教程'
refs['https://docs.midjourney.com/hc/en-us/articles/32023408776205-Prompt-Basics']='提示词基础'
def cited(ref,title=None):
 u=next(v for v in refs if ref in v)
 return f'<a href="{esc(u)}" rel="noopener noreferrer" target="_blank">{esc(title or refs[u])}</a>'
for current in new:
 en,cn,tip=current[:3]
 if len(cn)<=18 and len(en)<=44 and tip.strip() and len(tip)>9:
  entries.setdefault(tip,[]).append((en,cn))
sections={
'常用':['Stylize','Chaos','Weird','Parameter values','Aspect Ratio','Prompt','--seed','--no','Raw','Attachments','Styles','Personalization','Version','Thinking','Resolution','Live preview','Speed','Draft'],
'参数与参考图':['--ar','--c','--w','--s','--iw','--sw','--sref','--sv','--p','--oref','--ow','--cref','--cw','--q','--tile','--tile x','--tile y','--r','--edit','Moodboard','Image Prompt','Image Weight','Style Creator','Preview all','Global','Profile code','New profile'],
'图片与编辑':['Image','Upscale','4K Upscale','Vary','Pan','Zoom Out','Remix','Edit with prompt','Editor','Inpaint','Retexture','Describe','Use image','Run batch as HD','Rerun in HD','Rerun with Thinking','Copy Seed','Use full prompt','Parameters','Copy parameters','Imagine bar'],
'视频与用量':['Video','--motion','--motion low','--motion high','--bs','--end','--loop','--video','SD','HD','480p','720p','Relax','Fast','Turbo','Video Resolution','--repeat','--hd','--sd','--draft','--thinking','Speed','Resolution'],
'版本与可见性':['Version','V9','V8.2','V8.1','V7','V6.1','Niji 8','--stealth','Public','Private','Share Folder','General access','Linkable','Viewer','Collaborator','Remove member','Leave Folder','Trash video','Spotlight video']}
topic={k.lower():i for i,k in enumerate(dict.fromkeys(x for v in sections.values() for x in v))}
code=re.compile(r'(--[a-z]+(?: (?:\d+(?:[.:]\d+)?|high|low|x|y))?)')
def mark(t):return code.sub(r'<code>\1</code>',esc(t))
items=[]
for tip,aliases in entries.items():
 aliases.sort(key=lambda x:(topic.get(x[0].lower(),999),len(x[1]),x[0].startswith('--'),len(x[0])))
 tags=[str(i) for i,v in enumerate(sections.values()) if {a[0].lower() for a in aliases}.intersection(s.lower() for s in v)]
 en,zh=aliases[0]
 label=' · '.join(dict.fromkeys([n for n in [en]+[s for s,t in aliases if s.startswith('--')] if len(n)<32]))[:64]
 terms=' '.join(dict.fromkeys(x for tt in aliases for x in tt)).lower()
 desc,_,sample=tip.partition('\n')
 extra=f'<aside>{mark(sample)}</aside>' if sample else ''
 main=f'<article data-tags="{" ".join(tags)}" data-terms="{esc(terms)}"><header><h2>{esc(zh)}</h2><small>{esc(label)}</small></header><p>{mark(desc)}</p>{extra}</article>'
 items.append((topic.get(en.lower(),999),main))
cards='\n'.join(item for _,item in sorted(items,key=lambda x:x[0]))
tabs=''.join(f'<button data-which="{i}" aria-pressed="{str(i==0).lower()}">{t}</button>' for i,t in enumerate([*sections,'全部']))
title='Midjourney 悬停讲解速查'
html='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<title>Midjourney 悬停讲解速查</title>
<style>
*{box-sizing:border-box}html{background:#f5f7f4;color:#173438;font:16px/1.68 system-ui,"PingFang SC",sans-serif}body{max-width:1160px;margin:0 auto;padding:36px 26px}h1{font-size:clamp(26px,4vw,38px);letter-spacing:-.02em;line-height:1.3;margin:.2em 0 .35em}small,summary,footer{font-size:13px;color:#526d6a}p{margin:0}a{color:#086b5f;text-decoration:underline;text-underline-offset:3px}input{width:100%;padding:13px 16px;font:inherit;border-radius:10px;border:1px solid #c2d3ce;background:#fff;color:inherit}nav,header{display:flex;flex-wrap:wrap;align-items:center;gap:7px}nav{margin:14px 0 24px}button{cursor:pointer;background:#e7eeeb;color:#244741;border:0;border-radius:16px;padding:6px 13px;font-weight:500;line-height:1.45;font-family:inherit;font-size:14px}button[aria-pressed=true]{color:white;background:#0c5550}output{color:#496961;margin-left:auto;font-size:13px}button:hover{box-shadow:inset 0 0 0 1px #256958}button:focus-visible,input:focus{outline:2px solid #118a79;outline-offset:2px}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(308px,100%),1fr));gap:14px}article{border:1px solid #dbe4df;background:#fff;padding:18px 19px;border-radius:14px;overflow-wrap:anywhere}article:hover{border-color:#8db7ad}h2{font-size:18px;line-height:1.4;margin:0}header{justify-content:space-between;margin-bottom:9px}article p{font-size:15px}aside{margin-top:12px;padding:10px 12px;background:#ebf6f1;color:#154c46;border-radius:7px;font-size:14px}code{font:600 .93em ui-monospace,monospace;color:#05685b;white-space:nowrap}summary{cursor:pointer}details{margin:20px 0}details p,footer{margin:9px 0}details p{font-size:14px}footer{padding:12px 0}footer a{display:inline-block;margin:0 11px 8px 0}#empty{padding:14px 0}
@media(max-width:600px){body{padding:22px 15px}article{padding:16px}}@media print{nav,input,details,footer,output{display:none}article{break-inside:avoid}body{padding:0}}
</style>
<body><small>中文增强版 %%VERSION%%</small>
<h1>Midjourney 悬停讲解速查</h1>
<p>先选一个想改变的地方，保留其他设置，再比较两次结果。示例数值仅供试验。</p>
<details><summary>查看重点修正和依据</summary>'''
html+=f'''<p>常用参数的示例参考了 {cited("weoiquan-art","GitHub 中文生图指南")} 和 {cited("Reasonofmoon","镜头构图教程")}。教程主要针对 V8.2，当前版本与兼容性按 {cited("-Version","官方版本表")} 核对。</p>
<p>风格化、差异度、奇异度分别对应 {cited("-Stylize","0–1000")}、{cited("-Chaos","0–100")}、{cited("-Weird","0–3000")}。三项都显示 25% 时，实际值分别是 250、25、750。</p>
<p>V8 系列和 V9 没有全局偏好档案。仅写 <code>--p</code> 会取最近创建的兼容档案。{cited("-Personalization","偏好档案说明")}　{cited("-Moodboards","情绪板限制")}</p>
<p>标准版、Pro、Mega 可用快速模式生成 720p 视频。放松模式的视频只限 Pro 和 Mega 的标清。{cited("-Video","视频说明")}　{cited("-GPU-Speed","计算用量")}</p>
<p>官方{cited("-Resolution","分辨率页")}和{cited("-Version","版本表")}对 V8 系列的草稿支持描述不一致，实际以所选模型的菜单为准。</p>
</details><input type="search" id="search" aria-label="搜索全部讲解" placeholder="搜索全部讲解，试试「水彩」「放松」「--sw」" autocomplete="off">
<nav aria-label="分类">{tabs}<output aria-live="polite"></output></nav>
<p hidden id="empty">未找到对应讲解。可以试试中文名称、英文原名或简短的参数代码。</p>
<main>{cards}</main>
<footer>收录 {sum(map(len,entries.values()))} 个界面词条，合并成 {len(entries)} 种讲解。搜索在本机完成，点击来源链接才会打开外部网页。
<details><summary>本次核对的教程与文档</summary><p>{' '.join(cited(url) for url in refs)}</p></details></footer>'''
html+=r'''<script>
const search=document.querySelector('#search'),buttons=[...document.querySelectorAll('nav button')],cards=[...document.querySelectorAll('article')], all=buttons.at(-1).dataset.which;
const catalog=cards.map(el=>({el,terms:el.dataset.terms+' '+el.innerText.toLowerCase(),tags:el.dataset.tags.split(' ')}));
function show(which){
 let q=search.value.trim().toLowerCase(), n=0;
 for(const b of buttons)b.setAttribute('aria-pressed',String(which===b.dataset.which));
 for(const {el,terms,tags} of catalog){el.hidden=!(which===all||tags.includes(which))||!terms.includes(q);if(!el.hidden)n++}
 document.querySelector('output').textContent=n+' 条讲解'; document.querySelector('#empty').hidden=!!n;
}
for(const b of buttons)b.onclick=()=>{search.value='';show(b.dataset.which)};
search.oninput=()=>show(search.value.trim()?all:'0');show('0');
</script></body></html>'''
html=html.replace('el.innerText.toLowerCase()', 'el.textContent.toLowerCase()')
html=html.replace('%%VERSION%%',version)
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--out', type=Path, default=root.parent/'dist')
dest=parser.parse_args().out
dest.mkdir(parents=True,exist_ok=True)
dst=dest/f'Midjourney—悬停讲解速查—{version}.html'
if dst.is_symlink() or (dst.exists() and dst.read_text()!=html):
 raise FileExistsError(dst)
dst.write_text(html)
print(dst, len(items))
