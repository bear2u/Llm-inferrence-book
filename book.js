const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], root=document.documentElement;
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
function paint(){ $('#theme').textContent=root.dataset.theme==='dark'?'☀':'☾';$('#mode').value=root.dataset.mode||'ko'; }
paint();
$('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';save('handbookTheme',root.dataset.theme);paint()};
$('#mode').onchange=e=>{root.dataset.mode=e.target.value;save('handbookMode',e.target.value)};
function menu(show){document.body.classList.toggle('open',show);$('#menu').setAttribute('aria-expanded',String(show))}
$('#menu').onclick=()=>menu(!document.body.classList.contains('open'));$('#veil').onclick=()=>menu(false);
const nav=$('#sidebar'),active=$('[aria-current]');
if(active)nav.scrollTop=Math.max(0,active.offsetTop-210);
const search=$('#search'),input=$('#search input'),results=$('#results');
function norm(s){return s.toLowerCase().replace(/[\s\-_·/]/g,'')}
function find(){
 const q=norm(input.value);
 results.replaceChildren();
 for(const [url,name,en,sections,key] of BOOK){
  let sec=sections.find(([k,id])=>norm(k+id).includes(q)),match=norm(name+en+key).includes(q);
  if(q&&!sec&&!match&&!(q==='ttft'&&key.endsWith('llm-inference-metrics')))continue;
  const link=document.createElement('a'),subtitle=document.createElement('small');
  link.href=url+(!match&&sec?'#'+sec[1]:'');
  link.textContent=name+(!match&&sec?'  ›  '+sec[0]:'');subtitle.textContent=en;
  link.append(subtitle);link.onclick=()=>search.close();results.append(link);
 }
 if(!results.childElementCount)results.textContent='일치하는 제목이나 소제목이 없습니다.';
}
$('#find').onclick=()=>{menu(false);input.value='';find();search.showModal();input.focus()};
input.oninput=find;
input.onkeydown=e=>{if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();const a=results.querySelector('a');if(a)e.key==='Enter'?a.click():a.focus()}};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if(!search.open&&!e.target.matches('input,textarea,select')&&(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k'))){e.preventDefault();$('#find').click()}
});
search.onclick=e=>{if(e.target===search)search.close()};
const anchors=$$('.onpage a');
function progress(){let last=null;for(const a of anchors){if(document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<160)last=a}
 for(const a of anchors)a.classList.toggle('active',last===a);
 $('#progress').style.width=Math.min(100,100*scrollY/Math.max(1,root.scrollHeight-innerHeight))+'%'}
addEventListener('scroll',progress,{passive:true});progress();
for(const wrap of $$('.codewrap')){
 let b=document.createElement('button');b.textContent='복사';
 b.onclick=async()=>{try{await navigator.clipboard.writeText(wrap.querySelector('code').textContent);b.textContent='복사 완료'}catch{const r=document.createRange();r.selectNodeContents(wrap.querySelector('code'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='선택 완료'}setTimeout(()=>b.textContent='복사',1800)};wrap.append(b)
}
for(const img of $$('figure img')){const a=document.createElement('a');a.href=img.src;a.target='_blank';a.rel='noopener';img.replaceWith(a);a.append(img)}
const articles=new Map(BOOK.map(([file,,,sections,key])=>['/'+key,file]));
function fixLinks(e){
 for(const link of e.querySelectorAll('a[href^="/"]')){const [path,id]=link.getAttribute('href').split('#');const u=articles.get(path.replace(/\/$/,''));if(u)link.setAttribute('href',u+(id?'#'+id:''))}
}
for(const el of $$('[data-widget]')){
 fixLinks(el);new MutationObserver(()=>fixLinks(el)).observe(el,{subtree:true,childList:true});
}
