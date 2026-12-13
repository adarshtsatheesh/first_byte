const U=process.env.RUNNER_URL,T=process.env.RUNNER_TYPE||'piston';
export async function runC(code,stdin=''){
 if(T==='judge0'){
  const h={'Content-Type':'application/json'};
  if(process.env.RUNNER_KEY){h['X-RapidAPI-Key']=process.env.RUNNER_KEY;h['X-RapidAPI-Host']=new URL(U).host}
  const r=await fetch(`${U}/submissions?base64_encoded=false&wait=true`,{method:'POST',headers:h,
   body:JSON.stringify({source_code:code,language_id:50,stdin,cpu_time_limit:3})}).then(r=>r.json());
  return {stdout:r.stdout||'',stderr:(r.stderr||'')+(r.compile_output||'')+(r.message||'')};
 }
 const r=await fetch(`${U}/api/v2/execute`,{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({language:'c',version:'*',files:[{content:code}],stdin,run_timeout:3000,compile_timeout:10000})}).then(r=>r.json());
 return {stdout:r.run?.stdout||'',stderr:(r.compile?.code?r.compile.stderr:'')+(r.run?.stderr||'')+(r.message||'')};
}
