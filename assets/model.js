'use strict';
// This module is also used in the public model tests and the live checks.
const Model = (function () {
  const groups = ['Birds', 'Insects', 'Mammals', 'Other'];
  const klass = {Birds:'Aves', Insects:'Insecta', Mammals:'Mammalia'};
  const common = {Aves:'Birds', Insecta:'Insects', Mammalia:'Mammals'};
  const aliases = {'Troglodytes troglodytes':'Nannus troglodytes', 'Corvus monedula':'Coloeus monedula',
    'Carduelis chloris':'Chloris chloris',
    'Parus caeruleus':'Cyanistes caeruleus','Parus ater':'Periparus ater'};
  const key = name => aliases[name] || name;
  const photoFields = 'id:!t,attribution:!t,license_code:!t,medium_url:!t,original_dimensions:(width:!t,height:!t)';
  const countFields = '(count:!t,taxon:(id:!t,rank:!t,name:!t,preferred_common_name:!t,iconic_taxon_name:!t,is_active:!t,default_photo:('+photoFields+')))';
  const detailFields = '(name:!t,id:!t,rank:!t,wikipedia_url:!t,wikipedia_summary:!t,preferred_establishment_means:!t,ancestors:(rank:!t,name:!t),conservation_statuses:(status:!t,authority:!t,place:(id:!t,name:!t)),taxon_photos:(photo:('+photoFields+')))';
  const qs = values => new URLSearchParams(values).toString();
  const iso = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const uk = a => a.lat>=49.7 && a.lat<=61 && a.lon>=-8.7 && a.lon<=1.9;
  const pretty = n => n && n!=='null' ? n : '';
  function area(lat,lon,radius,label,gps=false,accuracy=0) {
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw new Error('Coordinates outside range');
    return {lat:+lat.toFixed(3),lon:+lon.toFixed(3),radius:[1,3,5,10,20].find(r=>r>=radius && r*1000>=accuracy)||20,label,gps,accuracy};
  }
  function bounds(a,date,id=1) {
    return {lat:a.lat,lng:a.lon,radius:a.radius,taxon_id:id,quality_grade:'research',captive:false,
      geo:true,geoprivacy:'open',taxon_geoprivacy:'open',acc_below:Math.min(500,a.radius*250),
      d1:(date.getFullYear()-4)+'-01-01',d2:iso(date)};
  }
  function inat(a,date,kind,page=1) {
    const params=bounds(a,date);
    if(kind==='month')params.month=date.getMonth()+1;
    if(kind==='recent')params.d1=iso(new Date(date.getFullYear(),date.getMonth(),date.getDate()-29));
    if(kind==='close')params.radius=1;
    if(kind==='close')params.acc_below=250;
    return '/inat/v2/observations/species_counts?'+qs({...params,page,per_page:500,locale:'en-GB',preferred_place_id:6857,fields:countFields});
  }
  function nbn(a,date,group,offset=0) {
    const p=new URLSearchParams({q:'kingdom:Animalia',lat:a.lat,lon:a.lon,radius:a.radius,pageSize:0,flimit:5000,foffset:offset});
    for(const q of ['year:['+(date.getFullYear()-4)+' TO '+date.getFullYear()+']',
        'identification_verification_status:Accepted*','coordinate_uncertainty:[0 TO '+Math.min(1500,a.radius*250)+']',
        'occurrence_status:PRESENT','rank:species','basis_of_record:(HUMAN_OBSERVATION OR MACHINE_OBSERVATION)',
        group==='month'?'month:'+(date.getMonth()+1):group==='Other'?'-class:(Aves OR Mammalia OR Insecta)':'class:'+klass[group]])p.append('fq',q);
    for(const f of ['names_and_lsid','data_resource','data_provider','license'])p.append('facets',f);
    return '/nbn/occurrences/search?'+p;
  }
  const histogram=(a,date,id)=>'/inat/v1/observations/histogram?'+qs({...bounds(a,date,id),interval:'month_of_year'});
  const details=ids=>'/inat/v2/taxa/'+ids.join(',')+'?'+qs({preferred_place_id:6857,locale:'en-GB',fields:detailFields});
  const exact=name=>'/inat/v1/taxa?'+qs({q:name,rank:'species',is_active:true,locale:'en-GB',preferred_place_id:6857,per_page:8});
  const magpie={url:'https://inaturalist-open-data.s3.amazonaws.com/photos/119728298/medium.jpg',id:119728298,w:1024,h:1008,credit:'© Agustín Povedano · CC BY-NC-SA'};
  const magpieIds=[119728298,38789257,29484098,103446096,120085445];
  function visiblePhotos(v,meta,hide){
    if(blocked(v,meta,hide))return [];
    const list=[v.photo,...(meta?.photos||[])].filter(p=>p&&p.id!==270119612);
    if(v.key==='Pica pica'||v.id===891696){
      const byId=new Map(list.map(p=>[p.id,p]));byId.set(magpie.id,magpie);
      return magpieIds.map(k=>byId.get(k)).filter(Boolean);
    }
    return [...new Map(list.map(p=>[p.id,p])).values()];
  }
  function blocked(v,meta,hide){
    if(!hide)return false;
    const tax=meta?.tax||{};
    if(tax.order==='Araneae'||v.type==='Arachnida'||tax.class==='Arachnida')return true;
    if(/\bspiders?\b/i.test(v.title||'')&&!['Mammals','Birds','Insects'].includes(v.group))return true;
    if(['Mammals','Birds','Insects'].includes(v.group))return false;
    // When an NBN-only name has no class yet, avoid loading a picture until classified.
    return !tax.class && !['Aves','Insecta','Mammalia','Mollusca','Reptilia','Amphibia','Actinopterygii','Chondrichthyes'].includes(v.type);
  }
  function photo(p){
    if(!p || p.id===270119612 || !/^cc(0|-by(-nc)?(-sa|-nd)?)$/.test(p.license_code) ||
      !/^https:\/\/inaturalist-open-data\.s3\.amazonaws\.com\/photos\/\d+\/medium\.(jpeg|jpg|png|webp)$/i.test(p.medium_url))return null;
    return {url:p.medium_url,credit:p.attribution,id:p.id,w:p.original_dimensions?.width||0,h:p.original_dimensions?.height||0};
  }
  const size=(p,kind)=>p.url.replace('/medium.','/'+kind+'.');
  const pictureQuery=id=>'/inat/v2/observations?'+qs({
    taxon_id:id,quality_grade:'research',captive:false,photos:true,order_by:'votes',per_page:5,
    photo_license:'cc0,cc-by,cc-by-sa,cc-by-nc,cc-by-nc-sa',
    fields:'(id:!t,taxon:(id:!t,ancestor_ids:!t),photos:('+photoFields.replace('medium_url','url')+'))'
  });
  function pictures(result,id){
    const photos=[];
    for(const row of result.results){
      if(row.taxon?.id!==id&&!row.taxon?.ancestor_ids?.includes(id))continue;
      for(const raw of row.photos||[]){
        const item=photo({...raw,medium_url:raw.url?.replace('/square.','/medium.')});
        if(item)photos.push(item);
      }
    }
    return photos.sort((a,b)=>Math.min(1100,b.w,b.h)-Math.min(1100,a.w,a.h)).slice(0,8);
  }
  function gallery(t){
    return (t.taxon_photos||[]).map(x=>photo(x.photo)).filter(Boolean)
      .sort((a,b)=>Math.min(1000,b.w,b.h)-Math.min(1000,a.w,a.h));
  }
  function dataset(a,date){
    return {a,day:iso(date),time:Date.now(),map:{},credits:{},complete:[],errors:[],partial:[]};
  }
  function row(d,name,group){
    const k=key(name);
    if(!Object.hasOwnProperty.call(d.map,k))d.map[k]={key:k,sci:name,group,ia:0,im:0,ir:0,ic:0,na:0,nm:0};
    return d.map[k];
  }
  function addInat(d,kind,result) {
    if(!Array.isArray(result.results))throw new Error('Missing species');
    for(const {taxon:t,count:n} of result.results){
      if(!t||!t.is_active||t.rank!=='species'||!t.name||t.name==='Homo sapiens'||!t.id||n<=0)continue;
      const v=row(d,t.name,common[t.iconic_taxon_name]||'Other');
      v.sci=t.name; v.id=t.id; v.type=t.iconic_taxon_name;
      v.title=v.ukName||pretty(t.preferred_common_name)||t.name;
      v.photo=v.photo||photo(t.default_photo);
      if(t.id===13094)v.photo={url:'https://inaturalist-open-data.s3.amazonaws.com/photos/591732718/medium.jpg',
        id:591732718,w:1365,h:2048,credit:'© Arjan Haverkamp · CC BY 2.0'};
      const field={all:'ia',month:'im',recent:'ir',close:'ic'}[kind];
      v[field]=Math.max(v[field],n);
    }
  }
  function addNbn(d,group,result) {
    if(result.status!=='OK' || !Array.isArray(result.facetResults))throw new Error('Missing records');
    for(const facet of result.facetResults) {
      if(facet.fieldName!=='names_and_lsid'){
        const values=d.credits[facet.fieldName]||(d.credits[facet.fieldName]=[]);
        for(const entry of facet.fieldResult)if(!values.includes(entry.label))values.push(entry.label);
        continue;
      }
      for(const {label,count} of facet.fieldResult){
        const [name,guid,en,kingdom,family]=label.split('|');
        if(kingdom!=='Animalia'||name==='Homo sapiens'||!/^[A-Z][a-z-]+ [a-z-]+$/.test(name)||!guid||count<=0)continue;
        // A monthly facet alone does not establish an all-year denominator or a class.
        if(group==='month') {
          if(d.map[key(name)])d.map[key(name)].nm=count;
          continue;
        }
        const v=row(d,name,group);
        v.na=Math.max(v.na,count); v.guid=guid; v.nbnName=name; v.ukName=pretty(en);
        v.family=pretty(family); v.title=v.ukName||v.title||name;
      }
    }
  }
  // Compare within an animal group and within one provider to reduce recording-effort bias.
  function metrics(items,field){
    const counts=items.map(x=>x[field]).filter(n=>n>0).sort((a,b)=>b-a);
    const total=counts.reduce((a,b)=>a+b,0);
    return {total,n:counts.length,threshold:Math.max(8,counts[Math.floor(counts.length*.2)]||0)};
  }
  function rate(n,g){
    if(!n)return 0;
    if(n>=g.threshold)return 3;
    if(g.n<10||g.total<100)return 0;
    return n<=2?1:2;
  }
  function rank(d) {
    const items=Object.values(d.map);
    for(const group of groups) {
      const sub=items.filter(r=>r.group===group),i=metrics(sub,'ia'),n=metrics(sub,'na');
      for(const v of sub) {
        const a=rate(v.ia,i),b=rate(v.na,n);
        let level=Math.max(a,b);
        if(level===1&&Math.max(v.ia,v.na)>2)level=0;
        if(level===1 && (d.partial.length||d.errors.includes('all') || d.errors.includes(group)))level=0;
        v.rating=['Limited','Rare','Uncommon','Common'][level];
        // Never add overlapping provider totals or present this ordering as a probability.
        const log=Math.log1p;
        const baseline=Math.max(log(v.ia),log(v.na));
        const month=Math.max(log(v.im),log(v.nm));
        const recent=log(v.ir),close=log(v.ic);
        v.score=baseline*.55 + month*1.65 + recent*1.5 + Math.min(close,month+recent+.4)*.65
             + (v.ia && v.na ? .45 : 0) + (v.im && v.nm ? .35 : 0);
      }
    }
    return items.sort((a,b)=>b.score-a.score || a.title.localeCompare(b.title));
  }
  return {groups,area,iso,uk,key,inat,nbn,bounds,details,exact,visiblePhotos,blocked,histogram,
    dataset,addInat,addNbn,rank,metrics,rate,photo,gallery,size,pictureQuery,pictures};
})();
if(typeof module!=='undefined')module.exports=Model;
