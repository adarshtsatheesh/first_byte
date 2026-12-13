'use client';
import {useEffect,useState,useRef} from 'react';import {useRouter} from 'next/navigation';
import Editor from '@monaco-editor/react';import Brand from '@/components/Brand';import {Chase} from '@/components/Sprites';import {api} from '@/lib/client';
const START='#include <stdio.h>\n\nint main() {\n    // write your code here\n    return 0;\n}\n';
const norm=s=>(s||'').replace(/\r/g,'').split('\n').map(l=>l.trimEnd()).join('\n').trim();
export default function Play(){
 const r=useRouter();const [d,setD]=useState(null);const [left,setLeft]=useState(0);const off=useRef(0);
 const [ans,setAns]=useState([]);const [qi,setQi]=useState(0);const [code,setCode]=useState(START);const [stdin,setStdin]=useState('');
 const [out,setOut]=useState('');const [res,setRes]=useState(null);const [busy,setBusy]=useState(false);const sub=useRef(false);
 useEffect(()=>{api('me').then(x=>{if(x.status===401)return r.replace('/');if(!x.ok)return setTimeout(()=>location.reload(),3000);off.current=x.now-Date.now();setD(x);setAns(Array(5).fill(null));if(x.code)setCode(x.code)})},[]);
 useEffect(()=>{if(!d||d.done)return;const t=setInterval(()=>{const l=d.endsAt-(Date.now()+off.current);setLeft(l);if(l<=0&&!sub.current)submit(true)},500);return()=>clearInterval(t)});
 async function lock(){setBusy(true);const x=await api('mcq',{answers:ans});if(x.ok)setD({...d,round:2});setBusy(false)}
 async function run(){setBusy(true);setRes(null);setOut('Compiling and running...');const x=await api('run',{code,stdin:stdin&&!stdin.endsWith('\n')?stdin+'\n':stdin});setOut(x.error||((x.stdout||'')+(x.stderr?'\n'+x.stderr:''))||'(no output)');setBusy(false)}
 async function samples(){setBusy(true);setRes(null);const o=[];
  for(const [i,e] of d.coding.samples){const x=await api('run',{code,stdin:i+'\n'});o.push({i,e,got:x.stdout||x.stderr||x.error||'',pass:norm(x.stdout)===norm(e)})}
  setRes(o);setBusy(false)}
 async function submit(auto){if(!auto&&!confirm('Submit final answer? You cannot re-enter after this.'))return;
  sub.current=true;setBusy(true);const x=await api('submit',{code});if(!x.ok){sub.current=false;setBusy(false);if(!auto)alert(x.error||'Submit failed, try again');return}setD({done:true})}
 if(!d)return <main className="center"><p className="mut">Loading...</p></main>;
 if(d.done)return <main className="center"><Brand/><div className="card done"><Chase/><h2>SUBMISSION LOCKED</h2><p className="mut">Your answers are in. You can’t re-enter this challenge. Thanks for playing!</p></div></main>;
 const m=Math.max(0,Math.floor(left/1000)),T=`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
 return <div className="wrap">
  <div className="top"><Brand small/><div className="who">Player <b>{d.name}</b> · {d.class}</div><div className={'timer'+(m<300?' low':'')}>{T}</div></div>
  <div className="steps"><i className="on"/><i className={d.round===2?'on':''}/></div>
  {d.round===1?<div className="card">
   <div className="row sp"><span className="tag s">Round 1 · C basics</span><span className="mut">Question {qi+1} of 5</span></div>
   <div className="qtxt">{d.mcq[qi].q}</div>
   {d.mcq[qi].o.map((o,i)=><button key={i} className={'opt'+(ans[qi]===i?' sel':'')} onClick={()=>setAns(a=>a.map((v,j)=>j===qi?i:v))}>{o}</button>)}
   <div className="row sp" style={{marginTop:18}}>
    <button className="btn ghostb sm" disabled={qi===0} onClick={()=>setQi(qi-1)}>BACK</button>
    {qi<4?<button className="btn sm" onClick={()=>setQi(qi+1)}>NEXT</button>
     :<button className="btn sm" disabled={busy||ans.includes(null)} onClick={()=>{if(confirm('Lock Round 1? You can’t change answers after this.'))lock()}}>LOCK ROUND 1</button>}
   </div>
   <div className="row" style={{marginTop:16,gap:8}}>{ans.map((a,i)=><button key={i} className={'tag '+(a!==null?'s':'')} onClick={()=>setQi(i)} style={{cursor:'pointer',background:'none'}}>{i+1}</button>)}</div>
  </div>:<div className="split">
   <div className="card prob"><span className="tag s">Round 2 · Code</span><h2 style={{marginTop:14}}>{d.coding.title}</h2><p>{d.coding.desc}</p>
    {d.coding.samples.map(([i,o],k)=><div key={k} style={{marginTop:16}}><div className="mut" style={{fontSize:'.78rem'}}>Sample {k+1} input</div><pre>{i}</pre><div className="mut" style={{fontSize:'.78rem',marginTop:6}}>Expected output</div><pre>{o}</pre></div>)}
    <p className="mut" style={{fontSize:'.8rem',marginTop:16}}>Hidden test cases are checked on submit. Read input with scanf / fgets and print ONLY the required output (no prompts like “Enter n:”).</p></div>
   <div className="card" style={{padding:16}}>
    <div className="ed"><Editor height="420px" language="c" theme="vs-dark" value={code} onChange={v=>setCode(v||'')} options={{fontSize:14,minimap:{enabled:false},fontFamily:'JetBrains Mono, monospace',padding:{top:12},scrollBeyondLastLine:false}}/></div>
    <div className="row" style={{marginTop:14}}>
     <button className="btn ghostb sm" disabled={busy} onClick={run}>RUN</button>
     <button className="btn ghostb sm" disabled={busy} onClick={samples}>CHECK SAMPLES</button>
     <button className="btn sm" disabled={busy} style={{marginLeft:'auto'}} onClick={()=>submit(false)}>SUBMIT FINAL</button></div>
    <div className="io">
     <div><label className="lbl" htmlFor="si" style={{marginTop:0}}>Input (stdin) - type what your program reads</label>
      <textarea id="si" className="inp term" value={stdin} onChange={e=>setStdin(e.target.value)} placeholder={'Example:\n5'} spellCheck={false}/></div>
     <div><div className="lbl" style={{marginTop:0}}>Output</div>
      <pre className="term">{res?res.map((x,k)=><div key={k} className={x.pass?'pass':'bad'}>Sample {k+1}: {x.pass?'PASSED':'FAILED'}{!x.pass&&`\n  got: ${x.got.trim()}\n  expected: ${x.e}`}</div>):out||'Output appears here.'}</pre></div>
    </div>
   </div></div>}
 </div>}
