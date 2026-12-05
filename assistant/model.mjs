const oid=/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;
const rid=/^[a-z0-9][a-z0-9._-]{0,62}$/;
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const safeText=(s,max)=>typeof s==='string'&&s.length>0&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s);
export const BYTE_LIMIT=128*1024;
export function readGuide(input){
  if(typeof input!=='string'||input.length>BYTE_LIMIT)throw Error('Choose a guide smaller than 128 KB.');
  let obj; try{obj=JSON.parse(input)}catch{throw Error('Choose a JSON guide exported by Page Assistant.')}
  const fail=()=>{throw Error('This is not a valid repository guide.')};
  if(!obj||!Array.isArray(obj.repos)||obj.repos.length<1||obj.repos.length>12||!Array.isArray(obj.sources)||obj.sources.length>12)fail();
  const repos=new Map();
  for(const r of obj.repos){
    if(!r||!safeText(r.id,63)||!rid.test(r.id)||!safeText(r.commit,64)||!oid.test(r.commit)||!integer(r.indexed,1e6)||!integer(r.omitted,1e7)||repos.has(r.id))fail();
    repos.set(r.id,{id:r.id,commit:r.commit,indexed:r.indexed,omitted:r.omitted});
  }
  const sources=obj.sources.map(s=>{
    if(!s||!repos.has(s.repo)||repos.get(s.repo).commit!==s.commit||!safeText(s.path,600)||s.path.startsWith('/')||s.path.includes('\\')||s.path.split('/').some(v=>!v||v==='..'||v==='.')||!safeText(s.excerpt,1024)||!integer(s.line,1e7)||s.line<1||!integer(s.endLine,1e7)||s.endLine<s.line)fail();
    return {repo:s.repo,commit:s.commit,path:s.path,line:s.line,endLine:s.endLine,excerpt:s.excerpt};
  });
  return {repos:[...repos.values()],sources};
}
export function filterGuide(sources,query){
  const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return sources.filter(s=>{const hay=[s.repo,s.path,s.excerpt].join(' ').toLowerCase();return words.every(w=>hay.includes(w))});
}
