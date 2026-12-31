const M=require('../assets/model.js'),fs=require('fs'),cp=require('child_process');
const run=require('node:util').promisify(cp.execFile);
const wait=t=>new Promise(r=>setTimeout(r,t));
const output=[];
async function get(url){
 const file='validation/'+require('crypto').createHash('sha256').update(url).digest('hex')+'.json';
 fs.mkdirSync('validation',{recursive:true});
 if(!fs.existsSync(file)){
  await run('curl.exe',['-fsSL','--max-time','19','--retry','1','-A','CritterCompass/1.2 (github.com/Bin2hellnbak/Critter-Compass)',url.replace(/^\/inat/,'https://api.inaturalist.org').replace(/^\/nbn/,'https://records-ws.nbnatlas.org').replace(/^\/gbif/,'https://api.gbif.org/v1'),'-o',file]);
  await wait(1150);
 }
 return JSON.parse(fs.readFileSync(file));
}
async function check(lat,lon,radius,label,month) {
 const area=M.area(lat,lon,radius,label), date=new Date(2025,month-1,1), d=M.dataset(area,date);
 const test=new Date(2025,month,0), cutoff=M.iso(date), end=M.iso(test);
 const nbn=(async()=>{ for(const g of [...M.groups,'month'])M.addNbn(d,g,await get(M.nbn(area,date,g).replace('2021+TO+2025','2021+TO+2024')));})();
 const counts=async (kind,hold=false)=>{
  const target=hold?M.dataset(area,date):d;
  for(let page=1;page<=20;page++){
   let url=M.inat(area,date,kind,page);
   if(hold)url=url.replace('2021-01-01',cutoff).replace('d2='+cutoff,'d2='+end);
   else url=url.replace('d2='+cutoff,'d2='+M.iso(new Date(2025,month-1,0)));
   const r=await get(url);M.addInat(target,kind,r);if(r.total_results<=page*500)break;
  }
  return target;
 };
 for(const k of ['all','month','recent','close'])await counts(k);
 await nbn;
 for(const k of ['all','month']){
  const url=M.ebird(area,date,k).replace('2021%2C2025','2021%2C2024');
  M.addEbird(d,k,await get(url));
 }
 const predicted=M.rank(d);
 const check=await counts('all',true);
 const hit=arr=>arr.slice(0,10).map(v=>[v.sci,check.map[v.key]?.ia||0]);
 const model=hit(predicted), raw=hit([...predicted].sort((a,b)=>Math.max(b.ia,b.na,b.ea||0)-Math.max(a.ia,a.na,a.ea||0)));
 const result={area,cutoff,end,model,raw,heldout:Object.keys(check.map).length};
 output.push(result);console.log(JSON.stringify(result));fs.writeFileSync('validation/results.json',JSON.stringify(output,null,2));
}
(async()=>{for(const args of [[51.46,-.28,3,'Richmond Park',12],[51.46,-.28,3,'Richmond Park',6],[55.95,-3.19,3,'Edinburgh',4],[50.82,-.14,3,'Brighton',9]]){
try{await check(...args);}catch(e){console.error(e.message.slice(-240));}
}})();
