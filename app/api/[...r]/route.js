import {NextResponse as N} from 'next/server';
import {db} from '@/lib/db';import {read,set} from '@/lib/auth';import {runC} from '@/lib/runner';
import {MCQ,CODING,CLASSES} from '@/lib/questions';
export const dynamic='force-dynamic';
const DUR=(+process.env.DURATION_MIN||60)*60000;
const J=(d,s=200)=>N.json(d,{status:s});
const norm=s=>(s||'').replace(/\r/g,'').split('\n').map(l=>l.trimEnd()).join('\n').trim();
const rnd=(n,c)=>[...Array(n)].map(()=>c[Math.floor(Math.random()*c.length)]).join('');
const endOf=s=>new Date(s.started_at).getTime()+DUR;
async function me(){const s=read('fb_s');if(!s)return null;const {data}=await db.from('students').select('*').eq('id',s.id).single();return data}
async function finalize(st,code){
 if(st.status==='submitted')return st;code=(code||'').slice(0,20000);
 let p=0;const tests=CODING[st.coding_q].tests;
 if(code.trim()){const rs=await Promise.all(tests.map(([i,o])=>runC(code,i+'\n').then(r=>norm(r.stdout)===norm(o)).catch(()=>false)));p=rs.filter(Boolean).length}
 const {data}=await db.from('students').update({code,coding_score:Math.round(100*p/tests.length),coding_detail:{passed:p,total:tests.length},status:'submitted',submitted_at:new Date().toISOString()}).eq('id',st.id).select().single();
 return data}
const adm=()=>!!read('fb_a');
const H={
async 'POST login'(req){
 const {username,password}=await req.json();
 const {data:st}=await db.from('students').select('*').eq('username',(username||'').trim().toLowerCase()).maybeSingle();
 if(!st||st.password!==(password||'').trim().toUpperCase())return J({error:'Wrong username or password.'},401);
 if(st.status==='submitted')return J({error:'You have already completed the challenge. Re-entry is not allowed.'},403);
 if(!st.started_at)await db.from('students').update({started_at:new Date().toISOString(),status:'in_progress'}).eq('id',st.id);
 set('fb_s',{id:st.id});return J({ok:true})},
async 'GET me'(){
 let s=await me();if(!s)return J({error:'auth'},401);
 if(s.status!=='submitted'&&Date.now()>endOf(s)+15000)s=await finalize(s,s.code);
 if(s.status==='submitted')return J({done:true,name:s.name});
 const q=CODING[s.coding_q];
 return J({name:s.name,class:s.class,endsAt:endOf(s),now:Date.now(),round:s.mcq?2:1,mcq:MCQ.map(({q,o})=>({q,o})),
  coding:{title:q.title,desc:q.desc,samples:q.tests.slice(0,2)},code:s.code||''})},
async 'POST mcq'(req){
 const s=await me();if(!s||s.status==='submitted')return J({error:'auth'},401);
 if(s.mcq)return J({error:'Round 1 already locked'},400);
 const {answers}=await req.json();if(!Array.isArray(answers)||answers.length!==MCQ.length)return J({error:'Bad answers'},400);
 const score=answers.reduce((t,a,i)=>t+(a===MCQ[i].a?10:0),0);
 await db.from('students').update({mcq:answers,mcq_score:score}).eq('id',s.id);return J({ok:true})},
async 'POST run'(req){
 const s=await me();if(!s||s.status==='submitted'||!s.mcq||Date.now()>endOf(s)+15000)return J({error:'Not allowed'},403);
 const {code,stdin}=await req.json();const c=(code||'').slice(0,20000);
 await db.from('students').update({code:c}).eq('id',s.id);
 return J(await runC(c,(stdin||'').slice(0,5000)))},
async 'POST submit'(req){
 const s=await me();if(!s)return J({error:'auth'},401);
 const {code}=await req.json();await finalize(s,code);return J({ok:true})},
// ---- admin
async 'POST admin/login'(req){
 const {password}=await req.json();
 if(!process.env.ADMIN_PASSWORD||password!==process.env.ADMIN_PASSWORD)return J({error:'Wrong admin password'},401);
 set('fb_a',{a:1});return J({ok:true})},
async 'GET admin/students'(){
 if(!adm())return J({error:'auth'},401);
 const {data}=await db.from('students').select('*').order('created_at',{ascending:false});
 return J({students:data,mcq:MCQ,coding:CODING.map(c=>c.title)})},
async 'POST admin/students'(req){
 if(!adm())return J({error:'auth'},401);
 const {rows}=await req.json();
 const {data:ex}=await db.from('students').select('class,coding_q');const use={};
 ex.forEach(e=>{const u=use[e.class]??={};u[e.coding_q]=(u[e.coding_q]||0)+1});
 const out=[],bad=[];
 for(const r of rows){
  const name=(r.name||'').trim(),C=CLASSES.find(c=>c===(r.class||'').trim().toUpperCase().replace(/\s+/g,' '));
  if(!name||!C){bad.push(r);continue}
  // same class never shares a question until all 10 are used
  const u=use[C]??={},cnt=CODING.map((_,i)=>u[i]||0),m=Math.min(...cnt),pool=cnt.map((c,i)=>c===m?i:-1).filter(i=>i>=0);
  const q=pool[Math.floor(Math.random()*pool.length)];u[q]=(u[q]||0)+1;
  out.push({name,class:C,coding_q:q,username:(name.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g,'')||'user').slice(0,8)+rnd(3,'0123456789'),password:rnd(6,'ABCDEFGHJKLMNPQRSTUVWXYZ23456789')});}
 if(out.length){const {error}=await db.from('students').insert(out);if(error)return J({error:error.message},500)}
 return J({added:out.length,bad:bad.length})},
async 'POST admin/reset'(req){
 if(!adm())return J({error:'auth'},401);const {id}=await req.json();
 await db.from('students').update({status:'new',started_at:null,submitted_at:null,mcq:null,mcq_score:0,code:null,coding_score:0,coding_detail:null}).eq('id',id);return J({ok:true})},
async 'DELETE admin/students'(req){
 if(!adm())return J({error:'auth'},401);
 await db.from('students').delete().eq('id',new URL(req.url).searchParams.get('id'));return J({ok:true})}};
async function go(req,{params}){
 const h=H[req.method+' '+params.r.join('/')];if(!h)return J({error:'Not found'},404);
 try{return await h(req)}catch(e){return J({error:e.message},500)}}
export {go as GET,go as POST,go as DELETE};
