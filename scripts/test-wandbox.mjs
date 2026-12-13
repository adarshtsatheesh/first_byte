// Checks that the free Wandbox compiler works and holds up under load.
// Usage:  node scripts/test-wandbox.mjs [students=15] [compiler=gcc-head-c]
// Needs Node 18+ and internet. Run it from your own PC (or lab PC).
const N=+process.argv[2]||15, C=process.argv[3]||process.env.WANDBOX_COMPILER||'gcc-head-c';
const run=async(code,stdin='')=>{const t=Date.now();
 const j=await fetch('https://wandbox.org/api/compile.json',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({compiler:C,code,stdin})}).then(r=>r.json());return {j,ms:Date.now()-t}};
const good=`#include <stdio.h>
int main(){int n,a=0,b=1,t;scanf("%d",&n);for(int i=0;i<n;i++){printf("%d ",a);t=a+b;a=b;b=t;}printf("\\n");return 0;}`;
const bad='int main(){ return x; }';
const norm=s=>(s||'').split('\n').map(l=>l.trimEnd()).join('\n').trim();
console.log(`Compiler: ${C}\n`);
try{
 const a=await run(good,'5\n');
 console.log('1) Run program      :',norm(a.j.program_output)==='0 1 1 2 3'?'PASS':'FAIL',`(${a.ms} ms)`,
  norm(a.j.program_output)!=='0 1 1 2 3'?JSON.stringify(a.j).slice(0,300):'');
 const b=await run(bad);
 console.log('2) Compile error    :',b.j.compiler_error?'PASS (error reported)':'FAIL',`(${b.ms} ms)`);
 console.log(`3) ${N} students at once...`);
 const rs=await Promise.all(Array.from({length:N},async()=>{try{const r=await run(good,'5\n');return {ok:norm(r.j.program_output)==='0 1 1 2 3',ms:r.ms}}catch(e){return {ok:false,ms:0,e:e.message}}}));
 const ok=rs.filter(r=>r.ok),ms=ok.map(r=>r.ms);
 console.log(`   passed ${ok.length}/${N}`+(ms.length?`, avg ${Math.round(ms.reduce((x,y)=>x+y,0)/ms.length)} ms, slowest ${Math.max(...ms)} ms`:''));
 const e=rs.find(r=>!r.ok&&r.e);if(e)console.log('   sample error:',e.e);
 console.log(ok.length===N?'\nAll good.':'\nSome runs failed: wait a minute and retry, check the compiler name at https://wandbox.org/api/list.json, or use a paid/self-hosted runner.');
}catch(e){console.log('Could not reach Wandbox:',e.message)}
