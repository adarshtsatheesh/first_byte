import {execFile} from 'child_process';import {mkdtemp,writeFile,rm} from 'fs/promises';import os from 'os';import path from 'path';
const ex=(f,a,o)=>new Promise(r=>{const c=execFile(f,a,{timeout:o.t,maxBuffer:1e6},(e,so,se)=>r({so,se,e}));if(o.in!=null){c.stdin.on('error',()=>{});c.stdin.end(o.in)}});
// limits how many programs compile/run at once so a free host is not overwhelmed
let act=0;const wait=[];
const lim=()=>new Promise(r=>{const go=()=>{act++;r()};act<(+process.env.MAX_RUN||4)?go():wait.push(go)});
const rel=()=>{act--;wait.shift()?.()};
// RUNNER_TYPE=local: compiles with gcc installed on THIS machine (must be on PATH)
async function local(code,stdin){const d=await mkdtemp(path.join(os.tmpdir(),'fb-'));
 try{const exe=path.join(d,process.platform==='win32'?'a.exe':'a.out'),src=path.join(d,'m.c');await writeFile(src,code);
  const c=await ex(process.env.GCC_PATH||'gcc',[src,'-o',exe,'-lm'],{t:15000});
  if(c.e)return {stdout:'',stderr:c.se||String(c.e.message)};
  const r=await ex(exe,[],{t:3000,in:stdin});
  return {stdout:r.so||'',stderr:(r.se||'')+(r.e&&r.e.killed?'\nTime limit exceeded':'')}}
 finally{rm(d,{recursive:true,force:true}).catch(()=>{})}}
const U=process.env.RUNNER_URL,T=process.env.RUNNER_TYPE||'piston';
export async function runC(code,stdin=''){
 if(T==='wandbox'){await lim();try{ // free public service, no key needed
  for(let i=0;;i++){try{
   const j=await fetch('https://wandbox.org/api/compile.json',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({compiler:process.env.WANDBOX_COMPILER||'gcc-head-c',code,stdin})}).then(r=>r.json());
   return {stdout:j.program_output||'',stderr:(j.compiler_error||'')+(j.program_error||'')+(j.error||'')}
  }catch(e){if(i>=1)throw e}}}finally{rel()}}
 if(T==='local'){await lim();try{return await local(code,stdin)}finally{rel()}}
 if(T==='judge0'){await lim();try{
  const base=(U||'https://ce.judge0.com').replace(/\/$/,'');  // no URL set = free public Judge0 CE
  const h={'Content-Type':'application/json'};
  if(process.env.RUNNER_KEY){
   if(/rapidapi/i.test(base)){h['X-RapidAPI-Key']=process.env.RUNNER_KEY;h['X-RapidAPI-Host']=new URL(base).host}
   else h['X-Auth-Token']=process.env.RUNNER_KEY} // self-hosted Judge0: AUTHN_HEADER=X-Auth-Token
  const body=JSON.stringify({source_code:code,language_id:50,stdin,cpu_time_limit:3});
  let j;
  for(let i=0;;i++){try{
   let r=await fetch(`${base}/submissions?base64_encoded=false&wait=true`,{method:'POST',headers:h,body});
   j=await r.json();
   if(r.status===429||r.status>=500)throw new Error('Judge0 is busy');
   if(!r.ok&&/wait/i.test(j.error||'')){ // wait not allowed here: create, then poll
    r=await fetch(`${base}/submissions?base64_encoded=false`,{method:'POST',headers:h,body});j=await r.json();
    if(!r.ok)throw new Error(j.error||'Judge0 error');
    for(let k=0;k<25&&(!j.status||j.status.id<=2);k++){await new Promise(x=>setTimeout(x,800));
     j=await fetch(`${base}/submissions/${j.token}?base64_encoded=false`,{headers:h}).then(r=>r.json())}
   }else if(!r.ok)throw new Error(j.error||j.message||'Judge0 error');
   break}catch(e){if(i>=1)throw e;await new Promise(x=>setTimeout(x,1200))}}
  return {stdout:j.stdout||'',stderr:(j.stderr||'')+(j.compile_output||'')+(j.message||'')};
 }finally{rel()}}
 const r=await fetch(`${U}/api/v2/execute`,{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({language:'c',version:'*',files:[{content:code}],stdin,run_timeout:3000,compile_timeout:10000})}).then(r=>r.json());
 return {stdout:r.run?.stdout||'',stderr:(r.compile?.code?r.compile.stderr:'')+(r.run?.stderr||'')+(r.message||'')};
}
