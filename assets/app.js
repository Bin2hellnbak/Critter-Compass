'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const M=Model, main=$('#main'),nav=$('#nav'),modal=$('#modal'),detail=$('#detail');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const num=n=>n.toLocaleString('en-GB');
const day=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const monthName=()=>new Date(data.day+'T12:00').toLocaleDateString('en-GB',{month:'long'});
const clock=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const symbols={
 Owls:'<path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
 shade:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor"/>',
 hidden:'<path d="M3 3l18 18M9 5a12 12 0 0 1 13 7l-3 4M6 6a20 20 0 0 0-4 6q4 9 14 6m-7-9a4 4 0 0 0 6 6"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
 more:'<path d="M3 7h7m4 0h7M3 17h3m4 0h11"/><circle cx="12" cy="7" r="2.3"/><circle cx="8" cy="17" r="2.3"/>',
 down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 6 6 6-6 6"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 arrow:'<path d="M6 18 18 6M6 6h12v12"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 check:'<path d="m4.5 12.5 5 5 10-11"/>',
 sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8.5a5 5 0 0 1 0 7M18 5a9 9 0 0 1 0 14"/>',
 stop:'<rect x="6" y="6" width="12" height="12" fill="currentColor" rx="2"/>',
 book:'<path d="M6 3h13v18H6a2.5 2.5 0 0 1 0-5h13M3.5 18V5.5A2.5 2.5 0 0 1 6 3M9 9l2 2 4-4"/>',
 gps:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
 settings:'<path d="M9 4 10 2h4l1 2 2 1 2-.2L21 8l-1 2v4l1 2-2 3.2-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2L3 16l1-2v-4L3 8l2-3.2L7 5z"/><circle cx="12" cy="12" r="3.4"/>',
 refresh:'<path d="M20 10a8 8 0 1 0-1.5 7M20 4v6h-6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 photo:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.4"/><path d="m4 18 5-5 3 3 4-5 5 5"/>',
 expand:'<path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5"/>',
 export:'<path d="M3 15v5h18v-5m-9 0V3M7 8l5-5 5 5"/>',
 leaf:'<path d="M5 18C2 5 14 8 21 3c0 12-6 18-14 15m-4 3L15 10"/>',
 Birds:'<path d="M4 16c6-2 5-12 12-12 3 0 4 2 4 4l2 1-3 1c-1 7-6 10-13 8l-4 2zm3 1 6-5m3-5h.2M11 19v2"/>',
 Insects:'<path d="M12 8C9 4 1 1 2 8q0 4 5 5-4 2-2 6c2 3 5 0 7-3 2 3 5 6 7 3q2-4-2-6 5-1 5-5C23 1 15 4 12 8Zm0 0v8m0-8-2-5m2 5 2-5"/>',
 Mammals:'<ellipse cx="5" cy="10" rx="2" ry="2.6"/><ellipse cx="10" cy="6" rx="1.7" ry="2.5"/><ellipse cx="15" cy="6" rx="1.7" ry="2.5"/><ellipse cx="20" cy="10" rx="2" ry="2.6"/><path d="M6 18c0-3 4-7 6-7s6 4 6 7c0 4-4 2-6 2s-6 2-6-2Z"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[name]+'</svg>';
const brand='<div class="brand"><svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="18" cy="18" r="14"/><path d="M18 1v6m0 22v6M1 18h6m22 0h6"/><path fill="currentColor" stroke="none" d="M9 28C11 21 8 15 28 8Q27 25 13 25L23 14Z"/><circle cx="10" cy="11" r="2" fill="#ed9e4c" stroke="none"/></svg>Critter Compass</div>';
const btn=(action,body,cls='',arg='',label='')=>'<button type="button" class="'+cls+'" data-do="'+action+'" data-arg="'+esc(arg)+'"'+(label?' aria-label="'+esc(label)+'"':'')+'>'+body+'</button>';
const link=(label,url,cls='link')=>btn('open',esc(label),cls,url);
const ib=(action,id,label,cls='iconBtn',arg='')=>btn(action,icon(id),cls,arg,label);
const opt=(action,ic,title,sub,arg='')=>btn(action,icon(ic)+'<span class="grow">'+esc(title)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+icon('next'),'option',arg);
const blank=(ic,title,note,extra='')=>'<div class="blank">'+icon(ic)+'<h2>'+esc(title)+'</h2><p>'+esc(note)+'</p>'+extra+'</div>';
const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(name))??fallback}catch{return fallback}};
const sleep=t=>new Promise(r=>setTimeout(r,t));
let journal=read('journal',{}),area=read('area',null),data=null,rows=[],tab='near',group='All',rarity='All',sort='Likely',unseen=false,query='',searching=false,limit=45;
let loading=false,locating=false,stale=false,problem='',issue='',gen=0,selected=null,selection=0,toastTimer,radius=area?.radius||3,kind='',lastGPS=0;
let media={},batchQueue=new Set(),batchTimer,photoObserver;
const photoUrl=(p,kind)=>p.bundled&&kind!=='original'?'owl-'+p.id+'.jpg':p.id===119728298?'magpie.jpg':p.id===591732718&&kind!=='original'?'robin.jpg':M.size(p,kind);
const owlGuide=M.owlGuide();
let wider=null,wideBusy=false,wideToken=0;
let hideSpiders=read('spiderPhotos',null)!=='show',startPending=read('spiderPhotos',null)===null;
let theme=read('appearance','system'),soundsOnly=false;
const mediaQuery=matchMedia('(prefers-color-scheme: dark)');
function appearance(){
 const night=theme==='dark'||(theme==='system'&&(window.Phone?.night?Phone.night():mediaQuery.matches));
 document.documentElement.dataset.theme=night?'dark':'light';
 if(window.Phone?.appearance)Phone.appearance(theme);
}
mediaQuery.addListener(appearance);appearance();
function spiderChoice(first){
 const info='<p>Spiders will still appear by name, with their details and checkmarks. Hiding photos also covers other arachnids and animals whose group is still unknown.</p>';
 const choices=btn('spiders',icon('hidden')+'Hide photos','primary','hide')+btn('spiders','Show photos','ghost','show');
 if(!first)return sheet('Spider photos',info+choices,'spiders');
 nav.hidden=true;
 main.innerHTML='<div class="start"><header>'+brand+'</header><section><span class="symbol">'+icon('hidden')+'</span><h1>Show spider photos?</h1>'+info+choices+'<small>Change this any time in Settings.</small></section></div>';
}
function themeSheet(){
 sheet('Appearance',['system','light','dark'].map((v,i)=>opt('theme',v===theme?'check':'shade',['System','Light','Dark'][i],i===0?'Follow your phone’s theme':'',v)).join(''),'theme');
}
function hiddenFor(v){return M.blocked(v,media[v.key],hideSpiders);}
function pictures(v){return M.visiblePhotos(v,media[v.key],hideSpiders);}
const db=new Promise(resolve=>{
 const req=indexedDB.open('compass',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('cache');
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);
});
async function saved(k,value){
 const conn=await db;if(!conn)return;
 return new Promise(resolve=>{
  try{const cache=conn.transaction('cache',value?'readwrite':'readonly').objectStore('cache');
   const req=value?cache.put(value,k):cache.get(k);req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve();
  }catch{resolve()}
 });
}
function toast(msg,cmd='',label='',key=''){
 clearTimeout(toastTimer);
 const t=$('#toast');t.innerHTML='<div class="between">'+esc(msg)+(cmd?btn(cmd,label,'link',key):'')+'</div>';t.hidden=false;
 toastTimer=setTimeout(()=>t.hidden=true,3700);
}
const same=(a,b)=>a&&b&&a.lat===b.lat&&a.lon===b.lon&&a.radius===b.radius;
const userError=s=>{problem=s;const p=$('#locationError');if(p){p.textContent=s;p.hidden=!s;}};
let cooldown=0,busy=false,queue=[];
function drain(){
 if(busy||!queue.length)return;
 busy=true;
 setTimeout(()=>{
   busy=false;
   let entry=queue.shift();
   if(!entry)return;
   if(!entry.valid()){entry.reject(new Error('Expired'));drain();return;}
   cooldown=Date.now()+1100;
   request(entry.url).then(entry.resolve,entry.reject);
   drain();
 },Math.max(0,cooldown-Date.now()));
}
function api(url,priority=false,valid=()=>true){
 if(!url.startsWith('/inat/'))return request(url);
 return new Promise((resolve,reject)=>{
  queue[priority?'unshift':'push']({url,resolve,reject,valid});drain();
 });
}
async function request(url){
 const resp=await fetch(url,{cache:'no-store'});
 if(!resp.ok){
  if(resp.status===429)cooldown=Date.now()+30000;
  throw new Error('Service '+resp.status);
 }
 return resp.json();
}
function welcome(){
 nav.hidden=true;
 main.innerHTML='<div class="welcome"><div>'+brand+'</div><div class="intro"><h1>Wildlife on your doorstep.</h1><p>Discover what’s been spotted nearby and keep a private list of your own finds.</p>'+
 btn('gps',icon('gps')+'Use my location','primary')+btn('place','Enter a UK postcode or coordinates','secondary')+'<div class="notice">Area searches use iNaturalist, NBN Atlas and GBIF.</div>'+ 
 btn('credits','Robin · Arjan Haverkamp  ↗','credit')+'</div></div>';
}
function frame(){
 if(!area&&tab==='near'){welcome();return;}
 nav.hidden=false;
 nav.innerHTML='<div class="navbox">'+[['near','compass','Nearby'],['seen','book','Sightings'],['settings','settings','Settings']].map(([id,ic,n])=>
  btn('tab','<span>'+icon(ic)+'</span>'+n,id===tab?'current':'',id)).join('')+'</div>';
 if(tab==='settings'){settings();return;}
 const near=tab==='near';
 main.innerHTML='<div class="wrap"><div class="top between">'+(near?brand:'<h1>Sightings</h1>')+'<div class="flex">'+
 ib('search','search','Search species','iconBtn'+(searching?' on':''))+
 (near?ib('filters','more','Filter and sort','iconBtn'+(unseen||soundsOnly||rarity!=='All'||sort!=='Likely'?' on':'')):ib('export','export','Export sightings'))+'</div></div>'+
 (near?btn('place',icon('pin')+'<span class="cut" id="placeLabel">'+esc(area.label)+'</span><span class="thin">·</span>'+area.radius+' km'+icon('down'),'area'):
 '<p class="small about">Your field journal · Saved on this phone</p>')+
 (searching?'<div class="searchbar flex">'+icon('search')+'<input type="search" id="query" placeholder="Common or scientific name" value="'+esc(query)+'" aria-label="Search species">'+ib('search','close','Close search')+'</div>':'')+
 '<div class="chips" id="groups">'+['All','Birds','Owls',...M.groups.slice(1)].map(n=>btn('group',(symbols[n]?icon(n):'')+n,'pill'+(group===n?' active':''),n)).join('')+'</div>'+
 '<div id="status" aria-live="polite"></div><div id="results"></div></div>';
 if(searching)$('#query').oninput=e=>{query=e.target.value;limit=45;list();};
 status();list();
}
function status(){
 const el=$('#status');if(!el||tab!=='near')return;
 const checking=locating?'Getting a fresh location…':loading?'Checking local records…':'';
 el.innerHTML=(checking?'<div class="loader"></div><small>'+checking+'</small>':'')+
  (issue?btn('retry',esc(issue)+' · Retry','banner error'):'')+
  (area.accuracy>500?btn('place','Approximate fix · ±'+num(area.accuracy)+' m','banner'):'')+
  (stale&&data?btn('refresh','Saved list · '+day(data.time)+' '+clock(data.time)+' · Refresh','banner'):'')+
  (!loading && data && rows.length && !rows.some(x=>x.im||x.nm||x.em||x.ir)?btn('place','Little seasonal evidence here. Showing past records.','banner'):'');
}
function find(key){
 if(tab==='seen'&&journal[key])return journal[key].row;
 return data?.map[key]||wider?.map[key]||owlGuide.find(v=>v.key===key)||journal[key]?.row;
}
function compareOwls(){
 return tab==='near'&&area&&M.uk(area)&&(group==='Owls'||(['All','Birds'].includes(group)&&
   (/\bowls?\b/i.test(query)||/^(hoot|hooting|strigiformes)$/i.test(query.trim())||
    (query.trim().length>=3&&owlGuide.some(v=>[v.key,v.title].some(s=>s.toLowerCase().startsWith(query.trim().toLowerCase())))))));
}
function allowedRow(v){
 return (group==='All'||group===v.group||(group==='Owls'&&M.isOwl(v)))&&
   (M.matches(v,query)||(/^(hoot|hooting)$/i.test(query.trim())&&M.isOwl(v)))&&
   (tab==='seen'||((rarity==='All'||rarity===v.rating)&&(!unseen||!journal[v.key])&&(!soundsOnly||canPlay(v))));
}
function results(){
 let all=tab==='seen'?Object.values(journal).sort((a,b)=>b.time-a.time).map(o=>o.row):rows;
 const items=all.filter(allowedRow);
 if(tab==='near'&&sort==='Name')items.sort((a,b)=>a.title.localeCompare(b.title));
 if(tab==='near'&&sort==='Recent')items.sort((a,b)=>b.ir-a.ir||b.score-a.score);
 return items;
}
const badge=v=>'<span class="flag '+v.rating+'">'+(v.wider?'Within '+v.wider+' km':v.reference?'Guide only':v.rating)+'</span>';
const canPlay=v=>!!(v&&library[v.key]&&(!v.id||v.id===library[v.key].taxon));
function speaker(v,titled=false){
 const on=playing?.key===v.key;
 return canPlay(v)?btn('sound',icon(on?'stop':'sound')+(titled?(on?'Stop':'Listen'):''),'iconBtn play'+(on?' on':'')+(titled?' titled':''),v.key,(on?'Stop ':'Listen to ')+v.title):'';
}
function rowHtml(v){
 const marked=!!journal[v.key],p=pictures(v)[0];
 const thumb='<span class="thumb" data-key="'+esc(v.key)+'">'+(hiddenFor(v)?'<span aria-label="Photo hidden">'+icon('hidden')+'</span>':icon(symbols[v.group]?v.group:'leaf'))+
 (p?'<img loading="lazy" src="'+esc(photoUrl(p,'small'))+'" alt="">':'')+'</span>';
 const core='<span class="grow"><span class="name">'+esc(v.title)+'</span>'+
 (tab==='seen'?'<span class="sci">'+(journal[v.key].heard?'Heard · ':'')+esc(day(journal[v.key].time))+' · '+esc(journal[v.key].area)+'</span>':v.sci!==v.title?'<em class="sci">'+esc(v.sci)+'</em>':'')+badge(v)+'</span>';
 return '<div class="row">'+btn('detail',thumb+core,'species',v.key)+speaker(v)+btn('seen','<span>'+(marked?icon('check'):'')+'</span>','iconBtn check'+(marked?' on':''),v.key,(marked?'Unmark ':'Mark as seen ')+v.title)+'</div>';
}
// A separate set keeps records outside the chosen radius out of all local counts and ratings.
async function loadWider(){
 if(!compareOwls()||wider||wideBusy||area.radius>=20)return;
 const token=++wideToken,here=area,valid=()=>token===wideToken&&same(here,area);
 const date=new Date(),a={...here,radius:here.radius<10?10:20};
 wideBusy=true;
 let old=await saved('owl-area');
 if(!valid())return;
 if(!same(here,old?.origin)||!same(a,old?.a))old=null;
 if(old){wider=old;list();}
 if(!old||old.day!==M.iso(date)||old.errors.length||Date.now()-old.time>3*3600000){
  const d=M.dataset(a,date);d.origin=here;
  const feeds=[
   ['eBird',M.ebird(a,date,'owls'),r=>M.addEbird(d,'all',r)],
   ['NBN Atlas',M.nbn(a,date,'Birds'),r=>M.addNbn(d,'Birds',r)],
   ['iNaturalist',M.inat(a,date,'owls'),r=>M.addInat(d,'all',r)]
  ];
  await Promise.all(feeds.map(async ([name,url,parse])=>{
   try{const result=await api(url,false,valid);if(valid()){parse(result);d.complete.push(name);}}catch{d.errors.push(name);}
  }));
  if(!valid())return;
  for(const v of Object.values(d.map)){
   if(!M.isOwl(v)){delete d.map[v.key];continue;}
   v.wider=a.radius;v.rating='Wider';
   if(M.owls[v.key])v.title=M.owls[v.key][0];
  }
  if(!old||!d.errors.length||Object.keys(d.map).length>Object.keys(old.map).length){
   wider=d;if(d.complete.length)saved('owl-area',d);
  }
 }
 wideBusy=false;
 if(compareOwls())list();
 if(tab==='near'&&kind!=='gallery'&&selected?.reference&&wider?.map[selected.key])openSpecies(selected.key);
}
function comparisons(){
 if(!compareOwls()||rarity!=='All')return '';
 loadWider();
 const outside=Object.values(wider?.map||{}).filter(v=>!data?.map[v.key]&&allowedRow(v))
  .sort((x,y)=>sort==='Name'?x.title.localeCompare(y.title):Math.max(y.ia,y.na,y.ea||0)-Math.max(x.ia,x.na,x.ea||0));
 const guideRows=owlGuide.filter(v=>!data?.map[v.key]&&!wider?.map[v.key]&&allowedRow(v));
 const section=(label,note,items)=>items.length?'<section class="comparison"><h3>'+label+'</h3><p class="small">'+note+'</p>'+items.map(rowHtml).join('')+'</section>':'';
 return (wideBusy?'<p class="small rule">Checking the wider area…</p>':'')+
  section('Wider area','Reports within '+wider?.a.radius+' km. No matching report found in your '+area.radius+' km search.',outside)+
  (wider&&(wider.errors.length||wider.day!==M.iso(new Date()))?'<p class="small rule">Wider search '+(wider.complete.length?'incomplete or saved on '+day(wider.time):'unavailable')+'.</p>':'')+
  section('UK owl guide','Compare calls and photos. These species have no matching report in the results above.',guideRows);
}
function nightCard(items){
 if(tab!=='near'||loading||searching||sort!=='Likely'||rarity!=='All'||!['All','Birds'].includes(group))return '';
 const v=M.nightOwl(area,items);
 if(!v||items.indexOf(v)<4)return '';
 const p=pictures(v)[0];
 return '<div class="tonight flex">'+btn('detail',(p?'<img alt="" src="'+photoUrl(p,'small')+'">':'')+
  '<span><span class="kicker">Listen tonight</span><strong>'+esc(v.title)+'</strong></span>','grow flex',v.key)+speaker(v)+
  btn('group','Owls '+icon('next'),'allOwls flex','Owls','Compare owls')+'</div>';
}
function list(){
 const box=$('#results'); if(!box)return;
 photoObserver?.disconnect();
 const r=results(),near=tab==='near',owl=compareOwls(),extra=comparisons();
 const title=near?(owl?'Within '+area.radius+' km':sort==='Recent'?'Recent reports':sort==='Name'?'All species':r.some(x=>x.im||x.nm||x.em||x.ir)?'Most likely':'Recorded here'):'Your finds';
 const titleLine='<div class="between section"><div><h2>'+title+'</h2><div class="small">'+num(r.length)+' species'+(near&&data?' · '+monthName():'')+(unseen&&near?' · Unseen':'')+(soundsOnly&&near?' · Audio':'')+'</div></div>'+
 (near?'<label class="select"><select id="rarity" aria-label="Local rarity">'+['All','Common','Uncommon','Rare','Limited'].map(x=>'<option value="'+x+'"'+(rarity===x?' selected':'')+'>'+(x==='All'?'All rarities':x)+'</option>').join('')+'</select>'+icon('down')+'</label>':'')+'</div>';
 box.innerHTML=nightCard(r)+titleLine;
 if(near)$('#rarity').onchange=e=>{rarity=e.target.value;limit=45;list();};
 if(!r.length&&!extra){
  if(near && loading&&!rows.length){box.insertAdjacentHTML('beforeend',blank('compass','Looking around','Matching animal records to the season and your search area.'));return;}
  if(!near&&!Object.keys(journal).length)box.insertAdjacentHTML('beforeend',blank('book','A place for your finds','Tap a circle to mark a sighting, or choose Heard on a bird or recording page. Your finds stay on this phone.',btn('tab','Explore nearby','primary','near')));
  else if(near&&!rows.length)box.insertAdjacentHTML('beforeend',blank('pin',issue?'No data available':'No matching records','Try a larger radius or a different area.',btn('place','Change area','ghost')));
  else box.insertAdjacentHTML('beforeend',blank('search','No matches','Try another group, name or rarity.',(near&&query&&area.radius<20?btn('widen','Search within '+(area.radius<10?10:20)+' km','primary'):'')+btn('reset','Clear filters','ghost')));
  return;
 }
 box.insertAdjacentHTML('beforeend',(owl?'<p class="small owlHint">'+(loading?'Checking local records. ':!r.length?'No matching local reports to show. ':'')+'Owls can be heard where sightings are scarce. Compare calls quietly, away from the birds.</p>':'')+
  '<div id="rows">'+r.slice(0,limit).map(rowHtml).join('')+'</div>'+extra+
  (r.length>limit?btn('more','Show more · '+num(r.length-limit)+' remaining','ghost'):'')+
  (near?btn('about','How rarity works · Data and credits','link small about'):''));
 watchPhotos();
}
function reset(){
 group='All';sort='Likely';unseen=false;soundsOnly=false;rarity='All';query='';searching=false;limit=45;
}
function refreshList(){
 if(tab==='near'&&$('#results')){status();list();}
}
function persist(d){if(d?.time&&d===data&&!loading)saved('last',d);}
async function scan(a,force=false){
 const token=++gen,valid=()=>token===gen,now=new Date();
 if(force||!same(a,area)||wider?.day!==M.iso(now)){wideToken++;wider=null;wideBusy=false;}
 area=a; localStorage.setItem('area',JSON.stringify(a));problem='';issue='';tab='near';
 let cached=same(a,data?.a)?data:await saved('last');
 if(!valid())return;
 if(!same(a,cached?.a))cached=null;
 data=cached;rows=cached?M.rank(cached):[];
 stale=!!cached&&(Date.now()-cached.time>3*3600000||cached.day!==M.iso(now));
 loading=force||!cached||stale||cached.errors.length>0||(M.uk(a)&&!cached.complete.includes('eBird'));
 frame();
 if(!loading)return;
 const d=M.dataset(a,now);
 let changed=false;
 function showEarly(){
  if(!valid()||cached||changed||Object.keys(d.map).length<3)return;
  changed=true;data=d;rows=M.rank(d);
  for(const r of rows)r.rating='Loading';
  refreshList();
 }
 async function run(name,job){
  if(!valid())return;
  try{await job(); d.complete.push(name);}catch(e){d.errors.push(name);}
 }
 async function natural(){
  for(const k of ['month','recent','all',...(a.radius>1?['close']:[])]){
   await run(k,async()=>{
    for(let p=1;p<=20;p++){
     const response=await api(M.inat(a,now,k,p),false,valid);
     if(!valid())return;
     M.addInat(d,k,response);if(k==='month')showEarly();
     if(p*500>=response.total_results||!response.results.length)break;
     if(p===20)d.partial.push(k);
    }
   });
  }
 }
 async function atlas(){
  async function part(g){
   await run(g,async()=>{
    const res=await api(M.nbn(a,now,g));
    if(!valid())return;
    M.addNbn(d,g,res);
    if(res.facetResults.find(f=>f.fieldName==='names_and_lsid')?.fieldResult.length>=5000)d.partial.push(g);
   });
  }
  if(!M.uk(a))return;
  const monthly=api(M.nbn(a,now,'month')).catch(()=>null);
  for(const g of M.groups){if(!valid())return;await part(g);}
  await run('monthUK',async()=>M.addNbn(d,'month',await monthly));
 }
 async function checklists(){
  if(!M.uk(a))return;
  await Promise.all(['all','month'].map(k=>
   run(k==='all'?'eBird':'eBird season',async()=>{
    const r=await api(M.ebird(a,now,k));
    if(!valid())return;
    M.addEbird(d,k,r);
    if(k==='all')showEarly();
   })
  ));
 }
 await Promise.all([natural(),atlas(),checklists()]);
 if(!valid())return;
 loading=false;
 if(!d.complete.length || (!Object.keys(d.map).length&&d.errors.length&&cached)||
    (cached&&!cached.errors.length&&d.errors.length&&cached.day===d.day&&Object.keys(cached.map).length>Object.keys(d.map).length&&!Object.keys(d.map).some(k=>!cached.map[k]))){
    issue='Records unavailable';data=cached;stale=!!cached;
 }else{
    data=d;stale=false;
    if(d.errors.length||d.partial.length)issue='Partial list · '+[...d.errors,...d.partial].map(x=>x.startsWith('eBird')?x:M.groups.includes(x)||x==='monthUK'?'NBN '+(x==='monthUK'?'season':x):'iNaturalist '+x).join(', ');
 }
 rows=data?M.rank(data):[];
 if(data===d){
  persist(d);
  let revised=false;
  for(const [key,entry] of Object.entries(journal)){
   if(entry.row.rating==='Loading'&&entry.area===a.label&&data.map[key]){entry.row={...data.map[key]};revised=true;}
  }
  if(revised)try{localStorage.setItem('journal',JSON.stringify(journal));}catch{}
 }
 refreshList();
 if(selected&&tab==='near'&&kind!=='gallery'&&find(selected.key))openSpecies(selected.key);
}

function watchPhotos(){
 photoObserver=new IntersectionObserver(entries=>{
  for(const e of entries){
   if(!e.isIntersecting||e.target.querySelector('img'))continue;
   const v=find(e.target.dataset.key);if(!v||(hideSpiders&&v.type==='Arachnida'))continue;
   batchQueue.add(v);photoObserver.unobserve(e.target);
  }
  clearTimeout(batchTimer);batchTimer=setTimeout(photoBatch,180);
 },{rootMargin:'200px'});
 $$('.thumb').forEach(t=>{if(!t.querySelector('img'))photoObserver.observe(t)});
}
function visibleKey(v){return $$('.thumb').some(el=>{if(el.dataset.key!==v.key)return false;const box=el.getBoundingClientRect();return box.bottom>-300&&box.top<innerHeight+300;});}
function putImage(v){
 const p=pictures(v)[0]; if(!p)return;
 for(const el of $$('.thumb'))if(el.dataset.key===v.key&&!el.querySelector('img')){
  const img=new Image();img.alt='';img.src=photoUrl(p,'small');el.appendChild(img);
 }
}
async function supplement(meta,valid){
 if(meta.photos.length&&Math.max(...meta.photos.map(p=>Math.max(p.w,p.h)))>=1000)return;
 try{
  const more=M.pictures(await api(M.pictureQuery(meta.id),false,valid),meta.id);
  if(more.length)meta.photos=[...new Map([...more,...meta.photos].map(p=>[p.id,p])).values()];
 }catch{}
}
function metadata(t){
 const photos=M.gallery(t),tax={};
 for(const a of t.ancestors||[])if(['class','order','family','phylum'].includes(a.rank))tax[a.rank]=a.name;
 const conservation=(t.conservation_statuses||[]).filter(s=>s.place?.id===6857||(!s.place&&/IUCN/i.test(s.authority))).map(s=>[s.authority,s.status]);
 const summary=(t.wikipedia_summary||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\.{3,}$/,'…');
 return {at:Date.now(),id:t.id,photos,tax,summary,wiki:t.wikipedia_url,origin:t.preferred_establishment_means,conservation};
}
function attach(v,meta){
 media[v.key]=meta;
 if(hiddenFor(v))for(const el of $$('.thumb'))if(el.dataset.key===v.key)el.innerHTML=icon('hidden');
 if(meta.id)v.id=meta.id;
 if(meta.photos?.length && (!v.photo||Math.min(v.photo.w,v.photo.h)<750))v.photo=meta.photos[0];
 putImage(v);
}
async function resolveTaxon(v,priority=false){
 if(v.id)return v.id;
 if(calls[v.key])return v.id=calls[v.key];
 const t=(await api(M.exact(v.key),priority,()=>priority||visibleKey(v))).results.find(t=>t.is_active&&t.rank==='species'&&M.key(t.name)===v.key&&t.ancestor_ids?.includes(1));
 if(t){v.id=t.id; v.photo=M.photo(t.default_photo);putImage(v);}
 return v.id;
}
async function photoBatch(){
 const set=[...batchQueue].filter(visibleKey).slice(0,16);batchQueue.clear();
 const needs=[];
 await Promise.all(set.map(async v=>{
   if(v.photo||media[v.key])return;
   const c=await saved('tax:'+v.key);
   if(c&&Date.now()-c.at<14*86400000)attach(v,c);
   else needs.push(v);
 }));
 const known=needs.filter(v=>v.id||calls[v.key]),unknown=needs.filter(v=>!v.id&&!calls[v.key]);
 async function many(list){
  if(!list.length)return;
  try{
   const ids=list.map(v=>v.id||calls[v.key]);
   const payload=await api(M.details(ids),false,()=>list.some(visibleKey));
   for(const t of payload.results){
    const v=list.find(v=>M.key(t.name)===v.key && (v.id||calls[v.key])===t.id);if(!v)continue;
    const meta=metadata(t);attach(v,meta);saved('tax:'+v.key,meta);
    if(!meta.photos.length)supplement(meta,()=>visibleKey(v)).then(()=>{attach(v,meta);saved('tax:'+v.key,meta);});
   }
  }catch{}
 }
 await many(known);
 for(const v of unknown){
  try{if(!visibleKey(v))continue;await resolveTaxon(v);if(v.id&&!v.photo)await many([v]);}catch{}
 }
}
document.addEventListener('error',e=>{
 if(e.target.tagName!=='IMG')return;
 const img=e.target;
 const local=photos.find(p=>p.bundled&&img.src===M.size(p,'original'));
 if(local){img.src=photoUrl(local,'large');return;}
 if(img.src.includes('/small.')||img.src.includes('/original.')||img.src.includes('/large.')){
  img.src=img.src.replace(/\/(small|large|original)\./,'/medium.');return;
 }
 const el=img.parentElement;
 if(el?.classList.contains('thumb'))img.remove();
 else if(el)el.textContent='Photo unavailable offline';
},true);

let playing=null,audio=null,objectURL=null,recordingFile=null;
function syncSpeakers(){
 for(const el of $$('.play')){
  const on=playing?.key===el.dataset.arg;
  el.classList.toggle('on',on);el.innerHTML=icon(on?'stop':'sound')+(el.classList.contains('titled')?(on?'Stop':'Listen'):'');
  el.setAttribute('aria-label',(on?'Stop ':'Listen to ')+(find(el.dataset.arg)?.title||el.dataset.arg));
 }
}
function stopSound(){
 playing=null;
 if(audio){audio.onended=null;audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load();audio=null;}
 if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
 $('#player').hidden=true;document.body.classList.remove('playing');syncSpeakers();
}
function showPlayer(v,clip){
 const player=$('#player');player.hidden=false;document.body.classList.add('playing');
 player.innerHTML='<div class="flex">'+icon('sound')+'<div class="grow"><strong>'+esc(v.title)+'</strong> · '+esc(clip.label)+link(clip.credit+' ↗','https://www.inaturalist.org/observations/'+clip.obs,'credit')+'</div>'+ib('stop','stop','Stop recording')+'</div><progress value="0" max="1"></progress>';
}
async function listen(v){
 const was=playing?.key===v?.key;stopSound();if(was||!canPlay(v))return;
 const clip=library[v.key],token=playing={key:v.key};showPlayer(v,clip);syncSpeakers();
 try{
  if(!recordingFile)recordingFile=fetch('calls.bin').then(r=>{if(!r.ok)throw Error('Missing recordings');return r.blob();}).catch(e=>{recordingFile=null;throw e});
  const bank=await recordingFile;if(playing!==token)return;
  if(clip.offset+clip.bytes>bank.size)throw Error('Incomplete recording');
  const el=audio=new Audio();
  objectURL=URL.createObjectURL(bank.slice(clip.offset,clip.offset+clip.bytes,'audio/ogg'));
  el.src=objectURL;
  el.ontimeupdate=()=>{if(playing===token&&el.duration)$('#player progress').value=el.currentTime/el.duration;};
  el.onended=()=>{if(playing===token)stopSound();};
  el.onerror=()=>{if(playing===token){stopSound();toast('Could not play recording.');}};
  await el.play();if(playing!==token)el.pause();
 }catch{if(playing===token){stopSound();toast('Could not play recording.');}}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound();});

let photos=[],imageIndex=0;
function hero(v){
 if(hiddenFor(v))return '<div class="between covered">'+ib('back','back','Back to species','round')+'<span class="flex small">'+icon('hidden')+' Photo hidden</span></div>';
 const p=photos[0];
 return '<div class="hero">'+(p?btn('gallery','<img src="'+photoUrl(p,'large')+'" alt="'+esc(v.title)+'">','expand','','View full photograph'):'<span>'+icon('photo')+' &nbsp; Reference photo unavailable</span>')+
 '<div class="between">'+ib('back','back','Back to species','round')+(p?ib('gallery','expand','Open gallery','round'):'')+'</div>'+
 (p?btn('gallery',icon('photo')+' &nbsp;1 / '+photos.length,'gallery'):'')+'</div>'+
 (p?'<div style="padding:16px var(--g) 0">'+link(p.credit+' ↗','https://www.inaturalist.org/photos/'+p.id,'credit small')+'</div>':'');
}
function gallery(index=0){
 if(!selected||hiddenFor(selected)||!photos.length)return;
 kind='gallery';modal.hidden=false;imageIndex=(index+photos.length)%photos.length;
 const p=photos[imageIndex];if(!p)return closeModal();
 modal.innerHTML='<div class="viewer"><div class="between">'+ib('close','close','Close photo','round')+
 '<span>'+esc(selected.title)+'</span>'+ib('zoom','search','Zoom photo','round')+'</div><div class="viewport"><img alt="'+esc(selected.title)+'" src="'+photoUrl(p,'original')+'"></div>'+
 link(p.credit+' ↗','https://www.inaturalist.org/photos/'+p.id,'credit')+'<div class="between">'+ib('prev','back','Previous photo','round')+
 '<small style="color:white">'+(imageIndex+1)+' / '+photos.length+(p.w?' · '+p.w+' × '+p.h:'')+'</small>'+ib('next','next','Next photo','round')+'</div></div>';
 const port=$('.viewport'),img=port.querySelector('img');
 let z=1,x=0,y=0,points=new Map(),start,span=0,drag=false;
 const dist=()=>{const [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 function apply(){
   const dx=Math.max(0,(img.clientWidth*z-port.clientWidth)/2),dy=Math.max(0,(img.clientHeight*z-port.clientHeight)/2);
   x=Math.min(dx,Math.max(-dx,x));y=Math.min(dy,Math.max(-dy,y));
   img.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
 }
 port.zoom=()=>{z=z===1?2.5:1;x=y=0;apply();};
 port.ondblclick=port.zoom;
 port.onpointerdown=e=>{
  port.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size===1){start=e.clientX;drag=false;}else{drag=true;span=dist();}
 };
 port.onpointermove=e=>{
   if(!points.has(e.pointerId))return;
   const old=points.get(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(points.size===2){const size=dist();z=Math.max(1,Math.min(5,z*size/(span||size||1)));span=size;}
   else if(z>1){x+=e.clientX-old.x;y+=e.clientY-old.y;}
   apply();
 };
 port.onpointerup=e=>{
  points.delete(e.pointerId);
  if(!drag&&z===1&&Math.abs(e.clientX-start)>55)gallery(imageIndex+(e.clientX<start?1:-1));
 };
 port.onpointercancel=e=>points.delete(e.pointerId);
}
const pair=(a,b)=>'<div class="pair"><span>'+esc(a)+'</span><span>'+esc(b)+'</span></div>';
const stat=(n,label)=>'<div class="stat"><strong>'+num(n)+'</strong><small>'+esc(label)+'</small></div>';
function evidence(v){
 const stored=journal[v.key];
 if(tab==='seen'&&stored)return '<h2>From your journal</h2><p>'+(stored.heard?'Heard':'Seen')+' in '+esc(stored.area)+' · '+day(stored.time)+'</p><p class="small">Your private entry is separate from published records.</p>';
 if(v.reference||v.wider){
  const wide=v.wider;
  return '<h2>'+(wide?'Wider area':'UK owl guide')+'</h2><p class="small">'+(wide?
   'Within '+wide+' km of '+esc(area.label)+' · '+(Number(wider.day.slice(0,4))-4)+'–'+wider.day.slice(0,4)+'. No matching report found in your '+area.radius+' km results.':
   'For identification only. We haven’t found a matching local report in the available data.')+'</p>'+
   (wide?'<div class="stats">'+(v.ea?stat(v.ea,'eBird'):'')+(v.na?stat(v.na,'NBN Atlas'):'')+(v.ia?stat(v.ia,'iNaturalist'):'')+'</div>':'')+
   '<p class="small">Quiet or nocturnal species can go unreported. A wider report does not establish local presence. '+btn('about','About the data','link')+'</p>';
 }
 const thisArea=data&&data.map[v.key]===v;
 if(!thisArea)return '<h2>From your journal</h2><p>Seen in '+esc(journal[v.key]?.area)+' · '+day(journal[v.key]?.time)+'</p><p class="small">The rating was saved when you checked off this species.</p>';
 const month=monthName(),year=Number(data.day.slice(0,4))-4;
 return '<h2>Local evidence</h2><p class="small">'+esc(area.label)+' · within '+area.radius+' km · Jan '+year+' to '+day(data.time)+'</p>'+
 (v.ia||v.im||v.ir||v.ic?'<div class="stats">'+stat(v.ia||'–','iNaturalist')+stat(v.im,month)+stat(v.ir,'Last 30 days')+'</div>':'')+
 (v.na?'<div class="stats">'+stat(v.na,'NBN Atlas')+stat(v.nm,month)+'<div class="stat">'+link('UK profile ↗','https://species.nbnatlas.org/species/'+v.guid,'link small')+'</div></div>':'')+
 (v.ea||v.em?'<div class="stats">'+stat(v.ea||'–','eBird')+stat(v.em??(data.complete.includes('eBird season')?0:'–'),month)+'<div class="stat">'+link('Dataset ↗','https://www.gbif.org/dataset/'+M.eod,'link small')+'</div></div><p class="small">eBird reports use checklist locations. The bird may have been elsewhere along a walk.</p>':'')+
 (v.ic?'<p class="small">'+num(v.ic)+' iNaturalist records within the nearest kilometre.</p>':'')+
 '<p class="small">'+(data.errors.length||data.partial.length||loading?'Partial data. Missing counts may appear as zero. ':'')+
 'Months include all sampled years. Sources may overlap. '+btn('about','How ratings work','link')+'</p><div id="chart"></div>';
}
function profile(v,t){
 const st=t?.conservation||[],tax=t?.tax||{},field=guide[v.key];
 const wiki=(t?.wiki||'').replace(/^http:/,'https:');
 const article=wiki.startsWith('https://en.wikipedia.org/')?wiki:'https://en.wikipedia.org/wiki/'+encodeURIComponent(v.sci.replace(/ /g,'_'));
 return (field?'<h2>Field marks</h2><p>'+esc(field[0])+'</p><h3>Where to look</h3><p>'+esc(field[1])+'</p>':'')+
 (t?.summary?'<h2>About this species</h2><p>'+esc(t.summary)+'</p><small>'+link('Wikipedia contributors',article)+' · '+link('CC BY-SA','https://creativecommons.org/licenses/by-sa/4.0/')+'</small>':'')+
 '<h2>Classification</h2>'+pair('Scientific name',v.sci)+(v.nbnName&&v.nbnName!==v.sci?pair('UK inventory name',v.nbnName):'')+
 [['Phylum',tax.phylum],['Class',tax.class||v.type],['Order',tax.order],['Family',tax.family||v.family],['UK establishment',t?.origin]].filter(x=>x[1]).map(x=>pair(...x)).join('')+
 (st.length?'<h2>Conservation</h2>'+st.map(s=>pair(s[0],({LC:'Least concern',NT:'Near threatened',VU:'Vulnerable',EN:'Endangered',CR:'Critically endangered',DD:'Data deficient'})[s[1]]||s[1])).join('')+'<p class="small">Listings via iNaturalist. Conservation status is separate from local frequency.</p>':'')+
 '<h2>Further reading</h2>'+
 (v.id?opt('open','leaf','iNaturalist species profile','Photos, observations and taxonomy','https://www.inaturalist.org/taxa/'+v.id):'')+
 (v.guid?opt('open','book','NBN Atlas','UK species inventory','https://species.nbnatlas.org/species/'+v.guid):'')+
 opt('open','arrow','Wikipedia','Full species article',article)+opt('credits','info','Records and photo credits','Data partners and licences');
}
function renderChart(values){
 const counts=Array.from({length:12},(_,i)=>values[i+1]||0),max=Math.max(...counts);
 if(!max)return '';
 return '<h2>When it’s reported</h2><div class="bars">'+counts.map((n,i)=>'<div class="'+(i===new Date(data.day+'T12:00').getMonth()?'this':'')+'"><span>'+n+'</span><b style="height:'+Math.max(2,72*n/max)+'px"></b>'+'JFMAMJJASOND'[i]+'</div>').join('')+'</div><small>Local iNaturalist records by month across all sampled years. The darker bar marks '+monthName()+'.</small>';
}
function markButton(v){
 const entry=journal[v.key];
 if(entry)return btn('seen',icon('check')+(entry.heard?'Heard':'Seen')+' · Tap to undo','primary done',v.key);
 return btn('seen',icon('check')+'Mark as seen','primary',v.key)+
  (canPlay(v)||v.group==='Birds'?btn('heard',icon('sound')+'Heard','ghost',v.key,'Mark as heard'):'');
}
async function openSpecies(key){
 const v=find(key);if(!v)return;
 const token=++selection;selected=v;const current=()=>token===selection;
 document.body.style.overflow='hidden';detail.hidden=false;detail.scrollTop=0;$('#toast').hidden=true;
 photos=pictures(v);
 detail.innerHTML='<article><div id="hero">'+hero(v)+'</div><div class="body"><div class="between">'+badge(v)+'<div id="soundSlot">'+speaker(v,true)+'</div></div><h1>'+esc(v.title)+'</h1>'+
 (v.sci!==v.title?'<em class="sci">'+esc(v.sci)+'</em>':'')+
 (M.owls[key]?'<div class="callNote"><div class="kicker">Listen for</div>'+esc(M.owls[key][6])+'</div>':'')+
 evidence(v)+'<div id="profile">'+profile(v,null)+'</div></div><div class="dock">'+markButton(v)+'</div></article>';
 function apply(t){
  if(!current()||!t)return;
  attach(v,t);
  photos=pictures(v);
  $('#hero').innerHTML=hero(v);$('#profile').innerHTML=profile(v,t);
 }
 const cached=media[key]||await saved('tax:'+key);if(!current())return;
 if(cached)apply(cached);
 try{
  const id=await resolveTaxon(v,true);if(!current()||!id)return;
  if(!cached||Date.now()-cached.at>=14*86400000){
   const t=(await api(M.details([id]),true,current)).results.find(t=>t.id===id&&M.key(t.name)===v.key);
   if(t){const m=metadata(t);saved('tax:'+key,m);apply(m);
    supplement(m,current).then(()=>{if(m.photos.length){saved('tax:'+key,m);if(current()&&kind!=='gallery')apply(m);}});
   }
  }
  if(!current())return;
  if(data?.map[v.key]===v&&v.ia){
   const c='hist:'+id+':'+[area.lat,area.lon,area.radius,data.day].join(',');
   const counts=await saved(c);
   if(!current())return;
   if(counts)$('#chart').innerHTML=renderChart(counts);
   else api(M.histogram(area,new Date(data.day+'T12:00'),id),true,current).then(r=>{
    const h=r.results.month_of_year;if(current()&&$('#chart'))$('#chart').innerHTML=renderChart(h);saved(c,h);
   }).catch(()=>{});
  }

 }catch{if(current()&&!cached)$('#profile').insertAdjacentHTML('afterbegin','<div class="banner">Some details need a connection.</div>');}
}

function sheet(title,body,id){
 $('#toast').hidden=true;kind=id;document.body.style.overflow='hidden';modal.hidden=false;
 modal.innerHTML='<section class="sheet" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="between"><h2>'+esc(title)+'</h2>'+ib('close','close','Close')+'</div>'+body+'</section>';
}
function closeModal(){
 if(kind==='place'){searchId++;if(locating){Phone.cancelFix();locating=false;status();}}
 modal.hidden=true;modal.innerHTML='';kind='';
 if(detail.hidden)document.body.style.overflow='';
}
function goBack(){
 if(startPending)return false;
 if(!modal.hidden){closeModal();return true;}
 if(!detail.hidden){
  stopSound();detail.hidden=true;detail.innerHTML='';selection++;selected=null;document.body.style.overflow='';return true;
 }
 if(searching){searching=false;query='';frame();return true;}
 if(tab!=='near'){switchTab('near');return true;}
 return false;
}
function switchTab(id){$('#toast').hidden=true;stopSound();reset();tab=id;frame();scrollTo(0,0);}
function place(){
 radius=area?.radius||3;
 sheet('Search area','<div class="kicker">Radius</div><div class="chips">'+[1,3,5,10,20].map(n=>btn('radius',n+' km','pill'+(radius===n?' active':''),n)).join('')+'</div>'+
 (area?btn('applyArea','Use '+esc(area.label),'primary'):'')+
 btn('gps',icon('gps')+(locating?'Locating…':'Use my location'),area?'ghost':'primary')+
 '<div class="kicker">UK postcode or latitude, longitude</div><form id="placeForm"><input id="place" aria-label="Postcode or coordinates" placeholder="SW1A 1AA or 51.46, -0.28" autocomplete="off" maxlength="60"><button type="submit" class="ghost">Search here</button></form>'+
 '<div id="locationError" class="banner error" '+(problem?'':'hidden')+'>'+esc(problem)+'</div>'+
 (problem?btn('permissions','Android location settings','link small'):'')+
 '<p class="small">While in use, the app rounds GPS to 0.001° before asking iNaturalist, NBN Atlas, GBIF and Android’s geocoder about the area. Postcodes go to Postcodes.io. Your sightings stay on this phone.</p>','place');
 $('#placeForm').onsubmit=e=>{e.preventDefault();manual($('#place').value.trim());};
}
let searchId=0;
async function manual(value){
 const current=++searchId;
 const match=value.match(/^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
 const code=value.toUpperCase().replace(/\s+/g,'');
 let a;
 if(match){
  try{a=M.area(Number(match[1]),Number(match[2]),radius,'Chosen point');a.label=a.lat+'°, '+a.lon+'°';}
  catch{return userError('Latitude must be within ±90° and longitude within ±180°.');}
 }else if(/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(code)){
  try{
   const field=$('#placeForm button');field.disabled=true;field.textContent='Finding postcode…';
   const x=(await request('/uk/postcodes/'+code)).result;
   if(!x)throw new Error();
   a=M.area(x.latitude,x.longitude,radius,x.postcode);
  }catch{userError('Couldn’t locate that postcode. Check it or enter coordinates.');return;}
  finally{const f=$('#placeForm button');if(f){f.disabled=false;f.textContent='Search here';}}
 }else return userError('Enter a full UK postcode or two decimal coordinates separated by a comma.');
 if(current!==searchId||kind!=='place')return;
 Phone.cancelFix();locating=false;closeModal();reset();scrollTo(0,0);scan(a);
}
function gps(){
 if(locating)return;
 if(!area&&kind!=='place')place();
 locating=true;problem='';searchId++;status();
 const b=$('[data-do="gps"].ghost')||$('#modal [data-do="gps"]');
 if(b)b.textContent='Locating…';
 Phone.locate();
}
function onFix(lat,lon,accuracy){
 if(!locating)return;
 locating=false;lastGPS=Date.now();
 const a=M.area(lat,lon,radius,'Current location',true,accuracy);
 if(kind==='place')closeModal();
 if(same(a,area)&&area.gps){a.label=area.label;}
 if(tab!=='near'||selected){status();return;}
 if(area?.gps&&data&&(!M.uk(a)||data.complete.includes('eBird'))&&Math.hypot((a.lat-area.lat)*111000,(a.lon-area.lon)*111000*Math.cos(a.lat*Math.PI/180))<Math.min(300,area.radius*100)
    &&a.radius===area.radius&&Date.now()-data.time<3*3600000&&data.day===M.iso(new Date())&&!stale){
    area.accuracy=accuracy;issue='';status();return;
 }
 scan(a);
}
function onArea(lat,lon,name){
 if(area?.gps&&area.lat===lat&&area.lon===lon){
  area.label=name;localStorage.setItem('area',JSON.stringify(area));
  if($('#placeLabel'))$('#placeLabel').textContent=name;
 }
}
function fixFailed(reason){
 if(!locating)return;
 locating=false;lastGPS=Date.now();
 problem=reason==='denied'?'Location permission is off. Enter a postcode or allow location in Android settings.':'No fresh fix. Check Android location, step outside or enter a postcode.';
 if(area){issue='GPS unavailable · Showing last area';stale=!!data;}
 status();if(!area||kind==='place')place();else toast(problem);
}
function resumeApp(){
 if(startPending)return;
 if(locating||loading)return;
 if(area?.gps&&!problem&&Date.now()-lastGPS>180000&&tab==='near'&&!selected&&!kind)gps();
 else if(area&&data&&data.day!==M.iso(new Date())&&!loading&&!kind&&tab==='near'&&!selected)scan(area,true);
}
function settings(){
 main.innerHTML='<div class="wrap"><div class="top"><h1>Settings</h1></div><p class="small about">Critter Compass · Android 1.2</p>'+
 '<div class="kicker">Display</div>'+opt('themeSheet','shade','Appearance',theme==='system'?'System · follows your phone':theme==='dark'?'Dark':'Light')+
 opt('spiderChoice','hidden','Spider photos',hideSpiders?'Hidden · names still shown':'Shown')+
 '<div class="kicker rule">Field guide</div>'+opt('place','pin','Search area',area.label+' · '+area.radius+' km')+
 opt('refresh','refresh','Refresh records',data?'Last search '+day(data.time)+' at '+clock(data.time):'Try the current area again')+
 opt('export','export','Export sightings',Object.keys(journal).length+' saved species · CSV file')+
 '<div class="kicker rule">About</div>'+opt('about','info','How the list works','Local rarity, season and coverage')+opt('credits','book','Sources and credits','Data partners, photography and recordings')+
 opt('privacy','leaf','Privacy','Location, local storage and network requests')+opt('update','refresh','App updates','Check now or change download preferences')+
 opt('open','arrow','GitHub','Source and signed releases','https://github.com/Bin2hellnbak/Critter-Compass')+'</div>';
}
function about(){
 sheet('Local wildlife','<p>The list combines research-grade wild animal observations on iNaturalist with accepted NBN Atlas records and eBird checklists via GBIF in the UK. We match scientific names and keep the counts separate.</p>'+
 '<h3>Most likely</h3><p>Recent reports and records from the same calendar month carry the most weight. The ordering also considers the last five calendar years including this year, support from multiple sources and records within 1 km. “Recent” sorts by iNaturalist records in the last 30 days.</p>'+
 '<h3>Local reporting frequency</h3><p>Each source is compared within the same animal group and radius. The highest supported rating wins. These labels describe how often a species is reported. A rarely reported animal can live close by.</p>'+
 ['Common','Uncommon','Rare','Limited'].map((r,i)=>badge({rating:r})+'<p>'+['In the most reported fifth of the group, including ties, with at least eight records in one source.','Three or more reports in a well-recorded group, below the common threshold.','Only one or two reports per source in a well-recorded group. A secretive or overlooked species may also qualify.','Too little evidence to classify confidently. A group normally needs 10 species and 100 records. Partial searches can also limit a rating.'][i]+'</p>').join('')+
 '<h3>Owls</h3><p>Use Owls to compare calls. After sunset we can highlight a local owl with repeated reports and recent or seasonal evidence. This is a listening suggestion. We show local results first. Wider results and the UK guide are separate and have no local rarity. Use Heard in a profile to save an identification privately.</p>'+
 '<h3>Bird checklists</h3><p>eBird reports are grouped by species at checklist locations, which may cover a route. Publication can lag. We check the added species against the British List to reduce reports of escaped birds. We scale large checklist counts down before ranking and keep their original totals in each profile.</p>'+
 '<h3>What can be missed</h3><p>Records depend on observers, identification, habitat, season and publication delays. Obscured iNaturalist records, imprecise locations and unidentified groups are excluded. A record can be near the radius boundary. No report guarantees a sighting.</p>'+
 '<p>At most 10,000 taxa per iNaturalist query and 5,000 per NBN group. Where a limit is reached the list is marked partial. Reduce the radius for a denser area.</p>'+btn('credits','Data partners and credits','ghost'),'about');
}
function credits(){
 const c={};
 for(const source of [data,wider])for(const [key,values] of Object.entries(source?.credits||{}))c[key]=[...new Set([...(c[key]||[]),...values])];
 sheet('Sources and credits','<div class="sources"><h3>UK records</h3><p>'+link('National Biodiversity Network Atlas','https://nbnatlas.org/')+
 (data?' · '+esc(data.a.label)+' · '+day(data.time):'')+'. Data partners and datasets for this search and any wider owl check appear below. '+link('Licences and attribution','https://docs.nbnatlas.org/cite-nbn-atlas-data/')+'.</p>'+
 '<h3>Bird checklists</h3><p>'+link('EOD – eBird Observation Dataset','https://www.gbif.org/dataset/'+M.eod)+' · Cornell Lab of Ornithology and contributors via GBIF · DOI 10.15468/aomfnb · '+link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/')+'. Species names from the '+link('GBIF Backbone Taxonomy','https://www.gbif.org/dataset/d7dddbf4-2cf0-4f39-9b2a-bb099caae36c')+'. Names checked against the British Ornithologists’ Union’s '+link('British List','https://bou.org.uk/british-list/')+'.</p>'+ 
 '<h3>Owl guide</h3><p>Call and habitat notes informed by the '+link('British Trust for Ornithology','https://www.bto.org/learn/about-birds/bird-families/strigidae-owls')+' and '+link('Woodland Trust','https://www.woodlandtrust.org.uk/blog/owl-call-identification')+'.</p>'+
 Object.values(M.owls).map(([name,,id,,author,lic])=>'<p>'+esc(name)+' · '+link(author,'https://www.inaturalist.org/photos/'+id)+' · '+link(lic,'https://creativecommons.org/licenses/'+lic.slice(3).toLowerCase()+'/4.0/')+'</p>').join('')+
 '<h3>Observations and media</h3><p>'+link('iNaturalist contributors','https://www.inaturalist.org/')+'. Open a species for its photographer and playback for its recordist. Photos and field recordings are illustrations of the species and may come from elsewhere. Sound clips are edited excerpts with level changes and noise filtering. Some background sound may remain. Non-commercial use. Individual licences apply.</p>'+
 opt('open','book','Recording credits','Original sound IDs, authors and licences','https://github.com/Bin2hellnbak/Critter-Compass/blob/main/AUDIO.md')+'<p>Magpie · '+link('Agustín Povedano','https://www.inaturalist.org/photos/119728298')+' · '+link('CC BY-NC-SA','https://creativecommons.org/licenses/by-nc-sa/4.0/')+'.</p>'+
 '<p>Cover photo · '+link('European robin by Arjan Haverkamp','https://commons.wikimedia.org/wiki/File:Erithacus_rubecula_-Netherlands-8.jpg')+' · '+link('CC BY 2.0','https://creativecommons.org/licenses/by/2.0/')+'. Display cropped to fit.</p>'+
 '<p>Species summaries from '+link('Wikipedia','https://en.wikipedia.org/')+' via iNaturalist · '+link('CC BY-SA','https://creativecommons.org/licenses/by-sa/4.0/')+'. Further UK guidance from '+link('The Wildlife Trusts','https://www.wildlifetrusts.org/wildlife-explorer')+'.</p>'+
 '<p>'+link('Postcodes.io','https://postcodes.io/')+' · Contains OS data © Crown copyright and database right, Royal Mail data © Royal Mail copyright and database right and National Statistics data © Crown copyright and database right. Northern Ireland data © Crown copyright and database rights, Land & Property Services.</p>'+
 [['license','Licences'],['data_provider','NBN data partners'],['data_resource','NBN datasets']].map(([k,t])=>c[k]?.length?'<h3>'+t+'</h3><ul>'+c[k].slice().sort().map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'').join('')+'</div>','credits');
}
function toggle(v,heard=false){
 const old=journal[v.key];let next={...journal};
 if(old)delete next[v.key];else next[v.key]={time:Date.now(),area:area.label,heard,row:{...v}};
 try{localStorage.setItem('journal',JSON.stringify(next));}catch{return toast('Storage full. Export your sightings first.');}
 journal=next;Phone.tick();
 if(old&&selected&&tab==='seen')goBack();
 else if(selected&&$('.dock'))$('.dock').innerHTML=markButton(v);
 list();
 if(old){undo={entry:old,key:v.key};toast('Removed from sightings','undo','Undo');}
 else toast(v.title+(heard?' · Heard':' saved'),'seen','Undo',v.key);
}
let undo=null;
function exportJournal(){
 if(!Object.keys(journal).length)return toast('No sightings to export yet.');
 const quote=x=>'"'+String(x||'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 const lines=Object.values(journal).map(({row:v,area,time,heard})=>[v.title,v.sci,v.group,v.rating,area,new Date(time).toISOString(),heard?'Heard':'Seen'].map(quote).join(','));
 Phone.exportCsv('\ufeffName,Scientific name,Group,Local rating,Area,Recorded UTC,Method\r\n'+lines.join('\r\n'));
}
document.addEventListener('click',e=>{
 if(e.target===modal){closeModal();return;}
 const el=e.target.closest('button[data-do]');if(!el)return;
 const a=el.dataset.arg,action=el.dataset.do;
 if(el.closest('#toast'))$('#toast').hidden=true;
 switch(action){
  case 'open':
   if(selected&&hiddenFor(selected)&&el.closest('#detail')){
    sheet('Open external page?','<p>This website may show photos you’ve hidden in Critter Compass.</p>'+btn('close','Stay here','primary')+btn('leave','Open website','ghost',a),'external');
   }else Phone.open(a);
   break;
  case 'leave':closeModal();Phone.open(a);break;
  case 'themeSheet':themeSheet();break;
  case 'theme':theme=a;localStorage.setItem('appearance',JSON.stringify(theme));appearance();closeModal();settings();break;
  case 'spiderChoice':spiderChoice(false);break;
  case 'spiders':{
   hideSpiders=a!=='show';localStorage.setItem('spiderPhotos',JSON.stringify(a));
   if(startPending){startPending=false;main.innerHTML='';boot();}else{closeModal();settings();}break;
  }
  case 'soundsOnly':soundsOnly=!soundsOnly;el.classList.toggle('active',soundsOnly);el.setAttribute('aria-pressed',String(soundsOnly));limit=45;list();break;
  case 'tab':switchTab(a);break;
  case 'search':searching=!searching;query='';limit=45;frame();if(searching)$('#query').focus();break;
  case 'group':group=a;limit=45;$$('#groups button').forEach(b=>b.classList.toggle('active',b.dataset.arg===a));list();break;
  case 'more':limit+=60;list();break;
  case 'filters':sheet('Filter and sort','<div class="kicker">Show</div><div class="chips">'+['All species','Unseen only'].map((v,i)=>btn('unseen',v,'pill'+(+unseen===i?' active':''),i)).join('')+'</div>'+btn('soundsOnly',icon('sound')+'With recordings only','pill soundFilter'+(soundsOnly?' active':''))+'<div class="kicker">Order by</div>'+
   [['Likely','Most likely','Season, proximity and reporting frequency'],['Recent','Recent reports','iNaturalist in the last 30 days'],['Name','A to Z','By species name']].map(([s,label,sub])=>opt('sort',sort===s?'check':'compass',label,sub,s)).join('')+btn('reset','Reset filters','ghost')+btn('close','Done','primary'),'filter');break;
  case 'unseen':unseen=!!Number(a);$$('#modal .chips button').forEach(b=>b.classList.toggle('active',el===b));list();break;
  case 'sort':sort=a;closeModal();list();break;
  case 'reset':reset();closeModal();frame();break;
  case 'place':if(tab==='settings'){tab='near';frame();}place();break;
  case 'gps':gps();break;
  case 'permissions':Phone.settings();break;
  case 'radius':radius=Number(a);$$('#modal .chips button').forEach(b=>b.classList.toggle('active',el===b));break;
  case 'applyArea':closeModal();if(area.gps&&area.accuracy>radius*1000)toast('A wider search fits this location’s accuracy.');scan(M.area(area.lat,area.lon,radius,area.label,area.gps,area.accuracy));break;
  case 'refresh':scan(area,true);break;
  case 'retry':if(area.gps&&issue.startsWith('GPS'))gps();else scan(area,true);break;
  case 'heard':{const v=find(a);if(v&&!journal[a])toggle(v,true);break;}
  case 'widen':{
   const next={...area,radius:area.radius<10?10:20};
   radius=next.radius;scrollTo(0,0);scan(next);break;
  }
  case 'seen':{const v=tab==='seen'?journal[a]?.row:find(a);if(v)toggle(v);break;}
  case 'undo':if(undo){journal[undo.key]=undo.entry;localStorage.setItem('journal',JSON.stringify(journal));undo=null;list();if(selected&&$('.dock'))$('.dock').innerHTML=markButton(selected);}break;
  case 'export':exportJournal();break;
  case 'detail':openSpecies(a);break;
  case 'sound':listen(find(a));break;
  case 'stop':stopSound();break;
  case 'gallery':gallery(0);break;
  case 'zoom':$('.viewport').zoom();break;
  case 'next':gallery(imageIndex+1);break;
  case 'prev':gallery(imageIndex-1);break;
  case 'back':goBack();break;
  case 'close':closeModal();break;
  case 'about':about();break;
  case 'update':Phone.options();break;
  case 'credits':credits();break;
  case 'privacy':sheet('Privacy','<p>Location is checked while you use the app. Coordinates are rounded to three decimal places before area searches with iNaturalist, NBN Atlas and GBIF. GBIF receives an approximate search boundary for bird counts. The UK owl guide can also check reports within 10 or 20 km. Android’s geocoder may receive the rounded location to name the area. A postcode you choose to enter goes to Postcodes.io.</p><p>The latest area, cached results including the wider owl check, details, media and your sightings stay in app storage. The checklist is private unless you export it. Clearing app data or uninstalling removes it.</p><p>Amazon S3 delivers photos. Edited animal recordings are included in the app. GitHub receives app update checks and downloads. Network services receive normal connection information, including your IP address. You can turn off update checks in App updates.</p><p>Source links open in your browser. No account, ads or analytics.</p>','privacy');break;
 }
});
async function boot(){
 if(startPending)return spiderChoice(true);
 if(!area)return welcome();
 if(area.gps){
  const cache=await saved('last');
  if(same(area,cache?.a)){data=cache;rows=M.rank(data);stale=Date.now()-data.time>3*3600000;}
  frame();gps();
 }else await scan(area);
}
setInterval(()=>{if(!document.hidden&&!loading&&!locating&&!problem&&area?.gps)resumeApp();},60000);
boot();
