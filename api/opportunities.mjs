// Read-only request-time discovery. Fixed allowlist; never accepts a destination URL from a visitor.
// Public ATS interfaces: https://github.com/lever/postings-api and https://docs.greenhouse.io/job-board.html
const sources=[
 {id:'woven',org:'Woven by Toyota',provider:'Lever',token:'woven-by-toyota',url:'https://api.lever.co/v0/postings/woven-by-toyota?mode=json',board:'https://jobs.lever.co/woven-by-toyota'},
 {id:'brunswick',org:'Brunswick Group',provider:'Greenhouse',token:'brunswickgroup',url:'https://boards-api.greenhouse.io/v1/boards/brunswickgroup/jobs',board:'https://job-boards.greenhouse.io/brunswickgroup'},
 {id:'mujin',org:'Mujin',provider:'Lever',token:'mujininc',url:'https://api.lever.co/v0/postings/mujininc?mode=json',board:'https://jobs.lever.co/mujininc'}
];
const txt=(v,max=220)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,max);
const japan=/\bjapan\b|\btokyo\b|\bosaka\b|\bkyoto\b|\bnagoya\b|\byokohama\b|\bfukuoka\b|日本|東京|大阪|京都|名古屋|横浜|福岡|愛知|神奈川|静岡|つくば/i;
const early=/\bintern(?:ship|s)?\b|\bnew grad(?:uate)?s?\b|\bgraduate (?:program(?:me)?|scheme|trainee|role)\b|\bgraduate trainee\b|インターン|新卒|第二新卒/i;
const future=/register for future|talent (?:pool|community)|expression of interest|open application|general application|future opportunit/i;
function link(v,s){try{const u=new URL(v);const hosts=s.provider==='Lever'?['jobs.lever.co']:['job-boards.greenhouse.io','boards.greenhouse.io'];if(u.protocol!=='https:'||u.username||u.password||!hosts.includes(u.hostname)||!u.pathname.startsWith('/'+s.token+'/'))return null;u.search='';u.hash='';return u.href;}catch{return null}}
function classification(title){if(/software|engineer|data|robot|machine learning|\bAI\b|developer|technology|cloud|エンジニア|技術|データ|ソフトウェア/i.test(title))return 'Technology';if(/marketing|brand|communications?|広報|マーケティング/i.test(title))return 'Marketing';if(/finance|accounting|investment|経理|財務|金融/i.test(title))return 'Finance';if(/design|デザイン/i.test(title))return 'Design';if(/business|operations|strategy|consult|analyst|sales|営業|企画/i.test(title))return 'Business';return '';}
function normalize(raw,s){
 const lever=s.provider==='Lever',title=txt(lever?raw.text:raw.title),location=txt(lever?[raw.categories?.location,...(Array.isArray(raw.categories?.allLocations)?raw.categories.allLocations:[])].filter(Boolean).join(' · '):raw.location?.name),commitment=txt(raw.categories?.commitment),team=txt(raw.categories?.team),url=link(lever?raw.hostedUrl:raw.absolute_url,s);
 if(!title||!url||!japan.test(location)||!early.test(title+' '+commitment+' '+team)||future.test(title))return null;
 const type=/\bintern(?:ship|s)?\b|インターン/i.test(title+' '+commitment+' '+team)?'Internship':'Graduate Job';
 // Never claim a skill is required merely because it appears in a description. Title keywords are matching signals only.
 const titleSkills=[['SQL',/\bSQL\b/i],['Python',/\bPython\b/i],['Analytics',/\banalytics\b|\bdata analyst\b/i],['Design',/\bdesign\b/i],['Research',/\bresearch\b/i],['Marketing',/\bmarketing\b/i],['Communication',/\bcommunications?\b/i],['Excel',/\bExcel\b/i]].filter(([,re])=>re.test(title)).map(([k])=>k);
 const mode=({'on-site':'On-site','onsite':'On-site','hybrid':'Hybrid','remote':'Remote'})[String(raw.workplaceType||'').toLowerCase()]||'';
 return {id:s.id+'-'+txt(raw.id,100),title,org:s.org,location,type,field:classification(title),mode,titleSkills,url,provider:s.provider,sourceId:s.id,board:s.board};
}
async function loadSource(s,fetcher){
 try{
  const res=await fetcher(s.url,{headers:{accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(7500)});
  if(!res.ok)throw Error('upstream '+res.status);
  const data=await res.json(),rows=s.provider==='Lever'?data:data.jobs;
  if(!Array.isArray(rows))throw Error('Unexpected response');
  const items=rows.map(x=>normalize(x,s)).filter(Boolean).slice(0,120);
  return {source:{id:s.id,org:s.org,board:s.board,status:'ok',count:items.length},items};
 }catch{return {source:{id:s.id,org:s.org,board:s.board,status:'unavailable',count:0},items:[]}}
}
export async function collect(fetcher=fetch){
 const results=await Promise.all(sources.map(s=>loadSource(s,fetcher)));
 const seen=new Set(),jobs=[];for(const r of results)for(const j of r.items){const k=j.url;if(!seen.has(k)){seen.add(k);jobs.push(j)}}
 return {checkedAt:new Date().toISOString(),sources:results.map(r=>r.source),jobs};
}
let cached=null,expires=0,inflight=null;
export default async function handler(req,res){
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'})}
 if(!cached||Date.now()>=expires){
  if(!inflight)inflight=collect().then(data=>{cached=data;expires=Date.now()+(data.sources.every(s=>s.status==='ok')?600000:60000);return data}).finally(()=>{inflight=null});
  await inflight;
 }
 const ok=cached.sources.some(s=>s.status==='ok'),all=cached.sources.every(s=>s.status==='ok');
 res.setHeader('Cache-Control',all?'public, s-maxage=600, stale-while-revalidate=60':'no-store');
 return res.status(ok?200:503).json(cached);
}
