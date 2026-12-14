'use client';
import {useEffect,useState,useRef} from 'react';import {useRouter} from 'next/navigation';
import Editor from '@monaco-editor/react';import Brand from '@/components/Brand';import {Chase} from '@/components/Sprites';import {api} from '@/lib/client';
const START='#include <stdio.h>\n\nint main() {\n    // write your code here\n    return 0;\n}\n';
const norm=s=>(s||'').replace(/\r/g,'').split('\n').map(l=>l.trimEnd()).join('\n').trim();
const reads=c=>/scanf|fgets|gets|getchar|fscanf/.test(c);
const nl=s=>s&&!s.endsWith('\n')?s+'\n':s;
export default function Play(){
 const r=useRouter();
 const [d,setD]=useState(null);const [left,setLeft]=useState(0);const off=useRef(0);
 const [ans,setAns]=useState(Array(5).fill(null));const [qi,setQi]=useState(0);
 const [code,setCode]=useState(START);const [stdin,setStdin]=useState('');
 const [tab,setTab]=useState('input');const [out,setOut]=useState(null);const [sam,setSam]=useState(null);
 const [busy,setBusy]=useState('');const [ask,setAsk]=useState(null);const sub=useRef(false);const runRef=useRef();
 const load=()=>api('me').then(x=>{if(x.status===401)return r.replace('/');if(!x.ok)return void setTimeout(load,3000);
  off.current=(x.now||Date.now())-Date.now();setD(x);
  if(x.code)setCode(x.code);else try{const c=localStorage.getItem('fb_code_'+x.name);if(c)setCode(c)}catch{}});
 useEffect(()=>{load()},[]);

 // ---- exam lock: active from Start until the final submit
 const [lk,setLk]=useState(null);const [viol,setViol]=useState(0);const lkRef=useRef(null);const quiet=useRef(false);const codeRef=useRef(START);codeRef.current=code;
 const active=!!d&&!d.done&&d.ready!==false;
 const canFS=typeof document!=='undefined'&&!!document.documentElement.requestFullscreen;
 const say=m=>{quiet.current=true;alert(m);setTimeout(()=>{quiet.current=false},400)};
 async function goFS(){try{if(canFS&&!document.fullscreenElement)await document.documentElement.requestFullscreen();try{await navigator.keyboard?.lock?.(['Escape'])}catch{}}catch{}}
 function leaveFS(){try{navigator.keyboard?.unlock?.()}catch{}try{if(document.fullscreenElement)document.exitFullscreen()}catch{}}
 async function violation(type){
  if(lkRef.current||sub.current)return;lkRef.current=type;setLk(type);
  const x=await api('violation',{type,code:codeRef.current});
  if(x.done){leaveFS();setD({done:true});return}
  if(typeof x.count==='number')setViol(x.count)}
 async function resume(){await goFS();if(canFS&&!document.fullscreenElement)return;lkRef.current=null;setLk(null)}
 useEffect(()=>{if(d?.viol!==undefined)setViol(d.viol)},[d?.viol]);
 useEffect(()=>{
  if(!active)return;
  // after a reload the browser drops fullscreen: ask for a click (not counted as a violation)
  if(canFS&&!document.fullscreenElement&&!lkRef.current){lkRef.current='resume';setLk('resume')}
  const hid=()=>{if(document.hidden)violation('tab_hidden')};
  const blur=()=>setTimeout(()=>{if(quiet.current||!active)return;if(!document.hasFocus()&&!document.hidden)violation('window_blur')},350);
  const fs=()=>{if(canFS&&!document.fullscreenElement)violation('left_fullscreen')};
  const bu=e=>{e.preventDefault();e.returnValue=''};
  document.addEventListener('visibilitychange',hid);window.addEventListener('blur',blur);document.addEventListener('fullscreenchange',fs);window.addEventListener('beforeunload',bu);
  return()=>{document.removeEventListener('visibilitychange',hid);window.removeEventListener('blur',blur);document.removeEventListener('fullscreenchange',fs);window.removeEventListener('beforeunload',bu)}
 },[active]);
 useEffect(()=>{if(d?.done)leaveFS()},[d?.done]);
 useEffect(()=>{if(!d||d.done||d.ready===false)return;const t=setInterval(()=>{const l=d.endsAt-(Date.now()+off.current);setLeft(l);if(l<=0&&!sub.current)submit()},500);return()=>clearInterval(t)});
 useEffect(()=>{if(!d?.name)return;const t=setTimeout(()=>{try{localStorage.setItem('fb_code_'+d.name,code)}catch{}},500);return()=>clearTimeout(t)},[code]);
 async function start(){setBusy('start');await goFS();await api('start',{});await load();setBusy('')}
 async function lock(){setBusy('lock');const x=await api('mcq',{answers:ans});if(x.ok)setD({...d,round:2});else say(x.error||'Could not lock Round 1');setBusy('')}
 async function run(){
  if(busy)return;setBusy('run');setTab('output');setOut({kind:'run',text:'',err:''});const t=Date.now();
  const x=await api('run',{code,stdin:nl(stdin)});const ms=Date.now()-t;
  if(x.error)setOut({kind:'sys',text:'',err:x.error});
  else{const err=x.stderr||'';setOut({kind:/error:|undefined reference|ld returned/i.test(err)?'bad':err?'warn':'ok',text:x.stdout||'',err,ms})}
  setBusy('')}
 runRef.current=run;
 async function samples(){
  if(busy)return;setBusy('samples');setTab('samples');
  setSam(d.coding.samples.map(([i,e])=>({i,e,state:'wait'})));
  for(const [k,[i,e]] of d.coding.samples.entries()){
   setSam(s=>s.map((c,j)=>j===k?{...c,state:'run'}:c));
   const x=await api('run',{code,stdin:nl(i)});const got=x.error?'':(x.stdout||'');
   setSam(s=>s.map((c,j)=>j===k?{...c,state:'done',pass:!x.error&&norm(got)===norm(e),got,err:x.error||x.stderr||''}:c))}
  setBusy('')}
 async function submit(){
  sub.current=true;setBusy('submit');const x=await api('submit',{code});
  if(!x.ok){sub.current=false;setBusy('');say(x.error||'Submit failed, please press Submit again');return}
  leaveFS();setD({done:true})}
 if(!d)return <main className="center"><p className="mut">Loading...</p></main>;
 if(d.done)return <main className="center"><Brand/><div className="card done"><Chase/><h2>SUBMISSION LOCKED</h2><p className="mut">Your answers are in. You can’t re-enter this challenge. Thanks for playing!</p></div></main>;
 if(d.ready===false)return <main className="center"><Brand/><div className="card" style={{maxWidth:560,width:'100%'}}>
  <span className="tag s">Player ready</span><h2 style={{fontFamily:'var(--px)',fontSize:'1rem',lineHeight:1.6,margin:'14px 0 4px'}}>Welcome, {d.name}</h2><p className="mut">{d.class}</p>
  <ul className="rules"><li><b>Round 1:</b> 5 multiple-choice questions on C. Lock your answers to move on.</li>
   <li><b>Round 2:</b> write a C program. Use RUN to test it and CHECK SAMPLES to compare with the expected output.</li>
   <li>You have <b>{d.minutes} minutes</b> in total. The clock starts when you press Start.</li>
   <li>Print <b>only</b> what the problem asks for (no “Enter a number” prompts).</li>
   <li>The challenge runs in <b>full screen</b>. Switching tabs, minimizing, clicking away or leaving full screen <b>locks your screen and is recorded</b>{d.maxViol>0?<> — after <b>{d.maxViol}</b> such events your attempt is submitted automatically</>:null}. The clock keeps running.</li>
   <li>You get <b>one attempt</b>. After you submit, you can’t come back in.</li></ul>
  <button className="btn full" disabled={busy==='start'} onClick={start}>{busy==='start'?'STARTING...':'START CHALLENGE'}</button></div></main>;
 const m=Math.max(0,Math.floor(left/1000)),T=`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
 const [head,...rest]=d.round===1?d.mcq[qi].q.split('\n\n'):[''];
 const samDone=sam&&sam.every(c=>c.state==='done');
 return <div className="wrap">
  {lk&&<div className="lockov" role="alertdialog" aria-modal="true"><div className="card"><span className="tag s">{lk==='resume'?'Full screen required':'Screen locked'}</span>
   <h2>{lk==='resume'?'RETURN TO FULL SCREEN':'YOU LEFT THE CHALLENGE'}</h2>
   <p className="mut">{lk==='resume'?'The challenge must run in full screen. Click below to continue.':'Leaving the challenge window was recorded. The clock is still running.'}</p>
   {lk!=='resume'&&<p style={{margin:'12px 0'}}><b>Violations: {viol}{d.maxViol>0?' / '+d.maxViol:''}</b>{d.maxViol>0&&<span className="mut"> — at {d.maxViol} your attempt is submitted automatically</span>}</p>}
   <div className="timer" style={{margin:'8px 0 16px'}}>{T}</div>
   <button className="btn full" onClick={resume}>RETURN TO CHALLENGE</button></div></div>}
  <div className="top"><Brand small/><div className="who">Player <b>{d.name}</b> · {d.class}</div><div className={'timer'+(m<300?' low':'')} aria-label="Time left">{T}</div></div>
  <div className="stepper"><div className={'stp '+(d.round===1?'on':'done')}><i>{d.round===1?'1':'✓'}</i>C BASICS</div><div className="line"/><div className={'stp '+(d.round===2?'on':'')}><i>2</i>CODE CHALLENGE</div></div>
  {d.round===1?<div className="card">
   <div className="row sp"><span className="tag s">Round 1 · Question {qi+1} of 5</span><span className="mut" style={{fontSize:'.8rem'}}>{ans.filter(a=>a!==null).length} answered</span></div>
   <p style={{fontSize:'1.05rem',margin:'18px 0 10px',lineHeight:1.6}}>{head}</p>
   {rest.length>0&&<pre className="qcode">{rest.join('\n\n')}</pre>}
   {d.mcq[qi].o.map((o,i)=><button key={i} className={'opt'+(ans[qi]===i?' sel':'')} onClick={()=>setAns(a=>a.map((v,j)=>j===qi?i:v))}><b>{'ABCD'[i]}</b>{o}</button>)}
   <div className="row sp" style={{marginTop:18}}>
    <button className="btn ghostb sm" disabled={qi===0} onClick={()=>setQi(qi-1)}>BACK</button>
    {qi<4?<button className="btn sm" onClick={()=>setQi(qi+1)}>NEXT</button>
     :<button className="btn sm" disabled={busy||ans.includes(null)} onClick={()=>setAsk({t:'Lock Round 1?',p:'You can’t change your answers after this.',b:'LOCK',y:lock})}>LOCK ROUND 1</button>}</div>
   <div className="pal">{ans.map((a,i)=><button key={i} aria-label={`Question ${i+1}`} className={(a!==null?'ans ':'')+(i===qi?'cur':'')} onClick={()=>setQi(i)}>{i+1}</button>)}</div>
   {qi===4&&ans.includes(null)&&<p className="mut" style={{fontSize:'.8rem',marginTop:12}}>Answer every question to unlock Round 1.</p>}
  </div>:<div className="split">
   <div className="card prob"><span className="tag s">Round 2 · Code</span><h2 style={{marginTop:14}}>{d.coding.title}</h2><p>{d.coding.desc}</p>
    {d.coding.samples.map(([i,o],k)=><div key={k} style={{marginTop:16}}><div className="mut" style={{fontSize:'.78rem'}}>Sample {k+1} · input</div><pre>{i}</pre><div className="mut" style={{fontSize:'.78rem',marginTop:6}}>Expected output</div><pre>{o}</pre></div>)}
    <p className="mut" style={{fontSize:'.8rem',marginTop:16}}>Extra hidden tests are checked when you submit. Read input with scanf / fgets and print only the required output.</p></div>
   <div>
    <div className="card" style={{padding:14}}><div className="ed"><Editor height="400px" language="c" theme="vs-dark" value={code} onChange={v=>setCode(v||'')}
     onMount={(ed,mo)=>ed.addCommand(mo.KeyMod.CtrlCmd|mo.KeyCode.Enter,()=>runRef.current())}
     options={{fontSize:14,minimap:{enabled:false},fontFamily:'JetBrains Mono, monospace',padding:{top:12},scrollBeyondLastLine:false}}/></div>
     <div className="row" style={{marginTop:14}}>
      <button className="btn sm" disabled={!!busy} onClick={run}>{busy==='run'?'RUNNING...':'▶ RUN'}</button>
      <button className="btn ghostb sm" disabled={!!busy} onClick={samples}>{busy==='samples'?'CHECKING...':'CHECK SAMPLES'}</button>
      <span className="mut" style={{fontSize:'.72rem'}}><kbd>Ctrl</kbd>+<kbd>Enter</kbd> to run</span>
      <button className="btn sm" disabled={!!busy} style={{marginLeft:'auto'}} onClick={()=>setAsk({t:'Submit final answer?',p:'Your code is graded now and you can’t come back after this.',b:'SUBMIT',y:submit})}>SUBMIT FINAL</button></div>
     <div className="console">
      <div className="ctabs" role="tablist">{[['input','INPUT'],['output','OUTPUT'],['samples','SAMPLES']].map(([k,l])=><button key={k} role="tab" aria-selected={tab===k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}
       {k==='output'&&out&&out.kind!=='run'&&<i className={'dot '+out.kind}/>}{k==='samples'&&samDone&&<i className={'dot '+(sam.every(c=>c.pass)?'ok':'bad')}/>}</button>)}</div>
      <div className="cbody">
       {tab==='input'&&<>
        <div className="row" style={{gap:8,marginBottom:10}}><span className="mut" style={{fontSize:'.78rem'}}>Values your program reads (scanf / fgets). One per line or separated by spaces.</span>
         <span className="row" style={{marginLeft:'auto',gap:6}}>{d.coding.samples.map(([i],k)=><button key={k} className="btn ghostb sm" onClick={()=>setStdin(i)}>SAMPLE {k+1}</button>)}<button className="btn ghostb sm" onClick={()=>setStdin('')}>CLEAR</button></span></div>
        <textarea className="inp stdin" aria-label="Program input" value={stdin} onChange={e=>setStdin(e.target.value)} placeholder={'Example:\n5'} spellCheck={false}/>
        {reads(code)&&!stdin.trim()&&<p className="warn">Your program reads input, but this box is empty. Type a value or press SAMPLE 1.</p>}</>}
       {tab==='output'&&(!out?<p className="mut">Press RUN to see your program’s output here.</p>:<>
        <div className="row" style={{marginBottom:8}}><span className={'badge '+out.kind}>{{run:'RUNNING...',ok:'FINISHED',warn:'FINISHED WITH MESSAGES',bad:'ERROR',sys:'NOT RUN'}[out.kind]}</span>{out.ms!=null&&<span className="mut mono" style={{fontSize:'.78rem'}}>{(out.ms/1000).toFixed(1)}s</span>}</div>
        {out.kind!=='run'&&<pre className="term2">{out.text||(out.kind==='bad'||out.kind==='sys'?'':'(no output)')}</pre>}
        {out.err&&<pre className="term2 errp">{out.err}</pre>}</>)}
       {tab==='samples'&&(!sam?<p className="mut">Press CHECK SAMPLES to test your code against the sample cases.</p>:<>
        <div className="row" style={{marginBottom:10}}>{samDone?<span className={'badge '+(sam.every(c=>c.pass)?'ok':'bad')}>{sam.filter(c=>c.pass).length} / {sam.length} PASSED</span>:<span className="badge run">TESTING...</span>}</div>
        {sam.map((c,k)=><div key={k} className={'scard '+(c.state==='done'?(c.pass?'sc-ok':'sc-bad'):'')}>
         <div className="row sp"><b>Sample {k+1}</b><span className={c.state==='done'?(c.pass?'pass':'bad'):'mut'}>{c.state==='wait'?'waiting':c.state==='run'?'running...':c.pass?'PASSED':'FAILED'}</span></div>
         <div className="g3"><div><small>Input</small><pre>{c.i}</pre></div><div><small>Expected</small><pre>{c.e}</pre></div><div><small>Your output</small><pre>{c.state==='done'?(c.got||'(no output)'):'...'}</pre></div></div>
         {c.err&&<pre className="term2 errp">{c.err}</pre>}</div>)}</>)}
      </div></div></div></div></div>}
  {ask&&<div className="modal" onClick={()=>setAsk(null)}><div className="card" style={{maxWidth:420}} onClick={e=>e.stopPropagation()}><h3>{ask.t}</h3><p className="mut" style={{margin:'10px 0 18px'}}>{ask.p}</p>
   <div className="row sp"><button className="btn ghostb sm" onClick={()=>setAsk(null)}>CANCEL</button><button className="btn sm" onClick={()=>{const f=ask.y;setAsk(null);f()}}>{ask.b}</button></div></div></div>}
 </div>}
