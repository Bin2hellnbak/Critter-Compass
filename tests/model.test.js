const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const M=require('../assets/model.js');
const date=new Date(2026,0,4),a=M.area(51.460046,-.28001,3,'Sample area');
const payload=(name,count,rank='species')=>({results:[{taxon:{id:99,is_active:true,name,rank,iconic_taxon_name:'Aves'},count}]});
const local=(name,count)=>({status:'OK',facetResults:[{fieldName:'names_and_lsid',fieldResult:[{label:name+'|EXAMPLE|Wren|Animalia|Troglodytidae',count}]},{fieldName:'data_resource',fieldResult:[{label:'Sample dataset'}]}]});
const query=url=>new URL(url,'https://guide.invalid').searchParams;
test('Privacy rounding and coarse radius floor',()=>{
 assert.equal(a.lat,51.46);assert.equal(a.lon,-.28);assert.equal(M.area(52,-2,1,'GPS',true,2100).radius,3);
 assert.throws(()=>M.area(90.1,0,1,'Invalid'));assert.throws(()=>M.area(NaN,0,1,'Invalid'));
});
test('Research-grade animal filters and year rollover',()=>{
 const q=query(M.inat(a,date,'recent'));assert.equal(q.get('d1'),'2025-12-06');assert.equal(q.get('d2'),'2026-01-04');
 assert.equal(q.get('quality_grade'),'research');assert.equal(q.get('captive'),'false');
 for(const name of ['taxon_geoprivacy','geoprivacy'])assert.equal(q.get(name),'open');
 assert.equal(q.get('taxon_id'),'1');assert.equal(q.get('acc_below'),'500');
 assert.equal(query(M.inat(a,date,'close')).get('radius'),'1');
 assert.equal(query(M.inat(a,date,'month')).get('month'),'1');
 assert.equal(query(M.inat(a,date,'all',4)).get('page'),'4');
});
test('NBN selects accepted observations with an uncertainty limit',()=>{
 const q=query(M.nbn(a,date,'Insects'));assert.equal(q.get('pageSize'),'0');assert.equal(q.get('q'),'kingdom:Animalia');
 for(const field of ['identification_verification_status:Accepted*','occurrence_status:PRESENT','class:Insecta','rank:species','coordinate_uncertainty:[0 TO 750]','year:[2022 TO 2026]'])
  assert.ok(q.getAll('fq').includes(field));
});
test('Combine name variants, never add duplicate counts or overlap',()=>{
 const d=M.dataset(a,date);
 M.addNbn(d,'Birds',local('Troglodytes troglodytes',50));
 M.addInat(d,'all',payload('Nannus troglodytes',20));M.addInat(d,'all',payload('Nannus troglodytes',20));
 M.addNbn(d,'month',local('Troglodytes troglodytes',4));
 const rows=M.rank(d);assert.equal(rows.length,1);const v=rows[0];
 assert.deepEqual([v.na,v.ia,v.nm,v.title],[50,20,4,'Wren']);
 assert.deepEqual(d.credits.data_resource,['Sample dataset']);
});
test('Ignore non-species, people and out-of-scope records',()=>{
 const d=M.dataset(a,date);
 M.addInat(d,'all',payload('Homo sapiens',35));M.addInat(d,'all',payload('Bombus',20,'genus'));
 M.addInat(d,'all',payload('Anas sp.',5,'hybrid'));M.addNbn(d,'Birds',local('Anas',1));
 assert.equal(M.rank(d).length,0);assert.throws(()=>M.addNbn(d,'Birds',{}));
});
test('Season and recency can outweigh historic volume',()=>{
 const d=M.dataset(a,date);M.addInat(d,'all',payload('Summer visitor',500));
 M.addInat(d,'all',payload('Winter visitor',40));M.addInat(d,'month',payload('Winter visitor',7));
 M.addInat(d,'recent',payload('Winter visitor',3));assert.equal(M.rank(d)[0].title,'Winter visitor');
});
test('Sparse areas and missing feeds do not manufacture rarity',()=>{
 const d=M.dataset(a,date);M.addInat(d,'all',payload('Test animal',1));assert.equal(M.rank(d)[0].rating,'Limited');
 for(let i=1;i<=20;i++)M.addInat(d,'all',payload('Animal '+i,i));
 M.rank(d);assert.equal(d.map['Test animal'].rating,'Rare');assert.equal(d.map['Animal 7'].rating,'Uncommon');assert.equal(d.map['Animal 20'].rating,'Common');
 d.errors.push('Birds');M.rank(d);assert.equal(d.map['Test animal'].rating,'Limited');
});
test('Only attributed open images from the media host are displayed',()=>{
 const p={id:44,license_code:'cc-by',medium_url:'https://inaturalist-open-data.s3.amazonaws.com/photos/44/medium.jpg',attribution:'Test'};
 assert.equal(M.size(M.photo(p),'original'),'https://inaturalist-open-data.s3.amazonaws.com/photos/44/original.jpg');
 assert.equal(M.photo({...p,license_code:null}),null);assert.equal(M.photo({...p,medium_url:'https://example.com/file.jpg'}),null);
});
test('The magpie always leads with the reviewed adult, even with old cache and journal photos',()=>{
 const bad={id:270119612},adult={id:103446096};
 const v={key:'Pica pica',group:'Birds',photo:bad};
 assert.deepEqual(M.visiblePhotos(v,{photos:[bad,adult,{id:99}]},true).map(p=>p.id),[119728298,adult.id]);
 assert.equal(M.visiblePhotos(v,null,false)[0].id,119728298);
 assert.equal(M.photo({id:bad.id,license_code:'cc-by',medium_url:'https://inaturalist-open-data.s3.amazonaws.com/photos/270119612/medium.jpg'}),null);
 assert.ok(fs.statSync('assets/magpie.jpg').size>100000);
});
test('Photo hiding covers known spiders, cached arachnids and unclassified animals until resolved',()=>{
 const p={id:5},v={title:'Test',key:'Test species',group:'Other',photo:p};
 for(const item of [v,{...v,type:'Arachnida'},{...v,title:'Garden Spider'}]){
  assert.deepEqual(M.visiblePhotos(item,null,true),[]);
  assert.deepEqual(M.visiblePhotos(item,null,false),[p]);
 }
 for(const tax of [{class:'Arachnida'},{order:'Araneae'},{order:'Araneae',class:'Unknown'}])
  assert.deepEqual(M.visiblePhotos(v,{tax,photos:[p]},true),[]);
 assert.deepEqual(M.visiblePhotos(v,{tax:{class:'Amphibia'}},true),[p]);
 for(const group of ['Mammals','Birds','Insects'])assert.deepEqual(M.visiblePhotos({...v,group},null,true),[p]);
});
test('Each species links to one complete, credited offline recording',()=>{
 const {calls,library}=require('node:vm').runInNewContext(fs.readFileSync('assets/sounds.js','utf8')+'\n;({calls,library})');
 const bank=fs.readFileSync('assets/calls.bin'),credits=fs.readFileSync('AUDIO.md','utf8');
 const soundIDs=new Set(),taxa=new Set();let cursor=0;
 for(const [name,c] of Object.entries(library)){
  assert.equal(M.key(name),name);assert.equal(calls[name],c.taxon);
  assert.ok(c.obs>0&&c.id>0&&c.taxon>0&&c.label&&c.credit.includes('CC'));
  assert.ok(!soundIDs.has(c.id)&&!taxa.has(c.taxon));soundIDs.add(c.id);taxa.add(c.taxon);
  assert.ok(credits.includes('/observations/'+c.obs+')')&&credits.includes('/sounds/'+c.id+'.'));
  assert.ok(c.bytes>500&&c.offset===cursor);
  const ogg=bank.subarray(cursor,cursor+c.bytes);
  assert.equal(ogg.toString('ascii',0,4),'OggS');assert.ok(ogg.includes('OpusHead'));
  assert.ok(ogg[ogg.lastIndexOf('OggS')+5]&4);cursor+=c.bytes;
 }
 assert.equal(cursor,bank.length);assert.ok(soundIDs.size>=172);assert.ok(!soundIDs.has(1272984));
 assert.equal(library['Bombus terrestris'].id,62315);
 assert.ok(Object.keys(library).filter(name=>name.startsWith('Bombus ')).length>=5);
 assert.ok(fs.readFileSync('assets/index.html','utf8').includes('media-src blob:;'));
});
test('All local app scripts parse and no third-party script can load',()=>{
 for(const n of ['birds','model','app','guide','sounds'])new Function(fs.readFileSync('assets/'+n+'.js','utf8'));
 assert.match(fs.readFileSync('assets/index.html','utf8'),/script-src 'self';/);
});
const eResults=(...pairs)=>({facets:[{field:'SPECIES_KEY',counts:pairs.map(([name,count])=>({name:String(name),count}))}]});
test('GBIF requests return only aggregate present eBird counts inside a closed local polygon',()=>{
 const p=query(M.ebird(a,date));
 assert.equal(p.get('datasetKey'),M.eod);assert.equal(p.get('limit'),'0');assert.equal(p.get('facet'),'speciesKey');
 assert.equal(p.get('year'),'2022,2026');assert.equal(p.get('hasGeospatialIssue'),'false');assert.equal(p.get('occurrenceStatus'),'PRESENT');
 assert.equal(query(M.ebird(a,date,'month')).get('month'),'1');
 assert.equal(query(M.ebird(a,date,'owls')).get('taxonKey'),'1450');
 assert.equal(query(M.inat(a,date,'owls')).get('taxon_id'),'19350');
 const pts=p.get('geometry').slice(9,-2).split(',').map(x=>x.split(' ').map(Number));
 assert.equal(pts.length,33);assert.deepEqual(pts[0],pts[32]);
 for(const [lon,lat] of pts){
  const km=Math.hypot((lon-a.lon)*Math.cos(a.lat*Math.PI/180),lat-a.lat)*111.32;
  assert.ok(Math.abs(km-a.radius)<.002);
 }
});
test('Checklist species are matched, checked and counted separately regardless of response order',()=>{
 const d=M.dataset(a,date);
 M.addEbird(d,'month',eResults([9282206,3]));
 M.addNbn(d,'Birds',local('Strix aluco',4));
 M.addInat(d,'all',payload('Strix aluco',7));
 const r=eResults([9282206,14],[9282206,14],[2497295,2],[2498262,1],[999999999,2],[20315,4],[2497266,-1]);
 M.addEbird(d,'all',r);M.addEbird(d,'all',r);
 const rows=M.rank(d),v=d.map['Strix aluco'];
 assert.deepEqual([rows.length,v.title,v.na,v.ia,v.ea,v.em],[2,'Tawny Owl',4,7,14,3]);
 assert.equal(d.map['Asio flammeus'].group,'Birds');
 assert.throws(()=>M.addEbird(d,'all',{}));
});
test('Bird checklists do not alter ratings or scores for insects',()=>{
 const d=M.dataset(a,date);M.addNbn(d,'Insects',local('Bombus terrestris',12));
 const old={...M.rank(d)[0]};M.addEbird(d,'all',eResults([9282206,250],[2497921,110]));M.rank(d);
 assert.deepEqual(old,d.map[old.key]);
});
test('Owl and plural searches find owl species without confusing waterfowl or moths',()=>{
 const [tawny,,,long]=M.owlGuide();
 for(const s of ['owl','owls','tawny owls','Tawny','Strix aluco','strigiformes'])assert.ok(M.matches(tawny,s));
 assert.ok(M.matches(long,'long eared owl'));assert.ok(M.matches(long,'long-eared owls'));
 assert.ok(!M.matches({group:'Birds',title:'Waterfowl'},'owls'));assert.ok(!M.matches({group:'Insects',title:'Owl moth'},'owl'));
 assert.ok(M.matches({title:'Red Fox'},'foxes'));assert.ok(M.matches({title:'Painted Lady Butterfly'},'butterflies'));
});
test('Five owl profiles work offline but cannot create local reports or local rarity',()=>{
 const d=M.dataset(a,date),lib=require('node:vm').runInNewContext(fs.readFileSync('assets/sounds.js','utf8')+';library');
 const owls=M.owlGuide();assert.equal(owls.length,5);
 for(const v of owls){
  assert.equal(lib[v.key].taxon,v.id);assert.ok(v.reference);assert.equal(v.rating,'Guide');
  const p=M.visiblePhotos(v,null,true)[0];assert.ok(p.bundled);
  const jpg=fs.readFileSync('assets/owl-'+p.id+'.jpg');assert.equal(jpg.readUInt16BE(0),0xffd8);
 }
 assert.equal(M.rank(d).length,0);assert.equal(lib['Strix aluco'].id,1759037);
});
test('Night suggestions require seasonal or recent local evidence and depend on the Sun at the chosen place',()=>{
 const winter=new Date('2026-12-31T18:00:00Z'),summer=new Date('2026-06-21T18:00:00Z');
 assert.equal(M.afterSunset(a,winter),true);assert.equal(M.afterSunset(a,summer),false);
 const guide=M.owlGuide()[0],v={...guide,reference:false,im:2,ia:4};
 assert.equal(M.nightOwl(a,[v],winter),v);assert.equal(M.nightOwl(a,[v],summer),null);
 for(const bad of [guide,{...v,wider:10},{...v,im:0},{...v,im:1,ia:1}])assert.equal(M.nightOwl(a,[bad],winter),null);
});
