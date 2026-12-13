// Usage: node scripts/test-judge0.mjs [students=15] [url=https://ce.judge0.com]
const N=+process.argv[2]||15,U=(process.argv[3]||process.env.RUNNER_URL||'https://ce.judge0.com').replace(/\/$/,'');
const run=async(code,stdin='')=>{const t=Date.now();const r=await fetch(`${U}/submissions?base64_encoded=false&wait=true`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source_code:code,language_id:50,stdin})});
 const j=await r.json();return {j,ms:Date.now()-t,status:r.status}};
const good=`#include <stdio.h>
int main(){int n,a=0,b=1,t;scanf("%d",&n);for(int i=0;i<n;i++){printf("%d ",a);t=a+b;a=b;b=t;}printf("\\n");return 0;}`;
const norm=s=>(s||'').split('\n').map(l=>l.trimEnd()).join('\n').trim();
console.log('Judge0 at',U);
try{
 const a=await run(good,'5\n');console.log('1) Run program   :',norm(a.j.stdout)==='0 1 1 2 3'?'PASS':'FAIL',`(${a.ms} ms, HTTP ${a.status})`,norm(a.j.stdout)!=='0 1 1 2 3'?JSON.stringify(a.j).slice(0,300):'');
 const b=await run('int main(){return x;}');console.log('2) Compile error :',b.j.compile_output?'PASS':'FAIL');
 console.log(`3) ${N} students at once...`);
 const rs=await Promise.all(Array.from({length:N},async()=>{try{const r=await run(good,'5\n');return {ok:norm(r.j.stdout)==='0 1 1 2 3',ms:r.ms,st:r.status}}catch(e){return {ok:false,ms:0,st:e.message}}}));
 const ok=rs.filter(r=>r.ok);console.log(`   passed ${ok.length}/${N}`+(ok.length?`, slowest ${Math.max(...ok.map(r=>r.ms))} ms`:''));
 const bad=rs.find(r=>!r.ok);if(bad)console.log('   failure sample (HTTP status / error):',bad.st,'\n   429 = throttled: the public server is limiting you.');
}catch(e){console.log('Could not reach Judge0:',e.message)}
