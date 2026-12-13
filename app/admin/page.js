'use client';
import {useEffect,useState,useRef} from 'react';
import Brand from '@/components/Brand';import {api,CLASSES} from '@/lib/client';
const tot=s=>s.mcq_score+s.coding_score;
const dur=s=>s.submitted_at&&s.started_at?Math.round((new Date(s.submitted_at)-new Date(s.started_at))/1000):null;
const fmt=t=>t==null?'-':`${Math.floor(t/60)}m ${t%60}s`;
export default function Admin(){
 const [auth,setAuth]=useState(null);const [pw,setPw]=useState('');const [d,setD]=useState({students:[],mcq:[],coding:[]});
 const [tab,setTab]=useState('students');const [name,setName]=useState('');const [cls,setCls]=useState(CLASSES[0]);
 const [msg,setMsg]=useState('');const [view,setView]=useState(null);const [q,setQ]=useState('');const f=useRef();
 async function load(){const x=await api('admin/students');if(x.status===401)return setAuth(false);setAuth(true);if(!x.ok||!x.students)return setMsg(x.error||'Could not load students');setD(x)}
 useEffect(()=>{api('admin/logout',{}).then(()=>setAuth(false))},[]);
 useEffect(()=>{if(!auth)return;const t=setInterval(load,10000);return()=>clearInterval(t)},[auth]);
 async function login(e){e.preventDefault();const x=await api('admin/login',{password:pw});if(x.ok)load();else setMsg(x.error)}
 async function add(rows){const x=await api('admin/students',{rows});setMsg(x.error||`Added ${x.added}${x.bad?`, skipped ${x.bad} (bad name/class)`:''}`);load()}
 function csv(e){const fl=e.target.files[0];if(!fl)return;const rd=new FileReader();
  rd.onload=()=>{const rows=rd.result.split(/\r?\n/).map(l=>l.split(',').map(c=>c.trim().replace(/^"|"$/g,''))).filter(r=>r[0]).map(r=>({name:r[0],class:r[1]}));
   if(rows[0]&&rows[0].name.toLowerCase()==='name')rows.shift();add(rows)};rd.readAsText(fl);e.target.value=''}
 function exp(){const b=new Blob(['name,class,username,password\n'+d.students.map(s=>[s.name,s.class,s.username,s.password].join(',')).join('\n')],{type:'text/csv'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='first-byte-credentials.csv';a.click()}
 async function act(m,s){if(m==='del'&&!confirm(`Delete ${s.name}?`))return;if(m==='reset'&&!confirm(`Reset ${s.name}? Their answers are wiped and they can play again.`))return;
  m==='del'?await api('admin/students?id='+s.id,null,'DELETE'):await api('admin/reset',{id:s.id});load()}
 if(auth===null)return <main className="center"><p className="mut">Loading...</p></main>;
 if(!auth)return <main className="center"><Brand small/><form className="card login" onSubmit={login}><label className="lbl" htmlFor="ap">Admin password</label>
  <input id="ap" className="inp" type="password" value={pw} onChange={e=>setPw(e.target.value)} required/>{msg&&<p className="err">{msg}</p>}<button className="btn full">ENTER</button></form></main>;
 const S=d.students,done=S.filter(s=>s.status==='submitted'),live=S.filter(s=>s.status==='in_progress');
 const board=[...S.filter(s=>s.status!=='new')].sort((a,b)=>tot(b)-tot(a)||(dur(a)??9e9)-(dur(b)??9e9));
 const list=S.filter(s=>(s.name+s.class+s.username).toLowerCase().includes(q.toLowerCase()));
 return <div className="wrap">
  <div className="top"><Brand small/><div className="row"><span className="tag s">ADMIN</span><button className="btn ghostb sm" onClick={()=>{setPw('');api('admin/logout',{}).then(()=>setAuth(false))}}>LOGOUT</button></div></div>
  <div className="stats"><div className="stat">Players<b>{S.length}</b></div><div className="stat">Playing now<b>{live.length}</b></div><div className="stat">Submitted<b>{done.length}</b></div>
   <div className="stat">Top score<b>{board[0]?tot(board[0]):0}</b></div></div>
  <div className="tabs">{['students','leaderboard'].map(t=><button key={t} className={'btn sm '+(tab===t?'':'ghostb')} onClick={()=>setTab(t)}>{t.toUpperCase()}</button>)}</div>
  {tab==='students'?<>
   <div className="card" style={{marginBottom:18}}><div className="addgrid">
    <div><label className="lbl" htmlFor="n">Student name</label><input id="n" className="inp" value={name} onChange={e=>setName(e.target.value)}/></div>
    <div><label className="lbl" htmlFor="c">Class</label><select id="c" className="inp" value={cls} onChange={e=>setCls(e.target.value)}>{CLASSES.map(c=><option key={c}>{c}</option>)}</select></div>
    <button className="btn" disabled={!name.trim()} onClick={()=>{add([{name,class:cls}]);setName('')}}>ADD PLAYER</button></div>
    <div className="row" style={{marginTop:16}}><button className="btn ghostb sm" onClick={()=>f.current.click()}>IMPORT CSV</button><input ref={f} type="file" accept=".csv,text/csv" hidden onChange={csv}/>
     <button className="btn ghostb sm" onClick={exp} disabled={!S.length}>EXPORT CREDENTIALS</button><span className="mut" style={{fontSize:'.8rem'}}>CSV columns: name, class (e.g. Arun K, BCA A)</span>{msg&&<span className="ok">{msg}</span>}</div></div>
   <div className="card"><input className="inp" placeholder="Search name, class or username" value={q} onChange={e=>setQ(e.target.value)} style={{marginBottom:12}}/>
    <div className="tw"><table><thead><tr><th>Name</th><th>Class</th><th>Username</th><th>Password</th><th>Status</th><th>R1</th><th>R2</th><th>Total</th><th/></tr></thead><tbody>
    {list.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.class}</td><td className="mono">{s.username}</td><td className="mono">{s.password}</td>
     <td><span className={'tag '+(s.status==='submitted'?'s':s.status==='in_progress'?'p':'')}>{s.status.replace('_',' ')}</span></td>
     <td>{s.mcq?s.mcq_score:'-'}</td><td>{s.status==='submitted'?s.coding_score:'-'}</td><td><b>{tot(s)}</b></td>
     <td className="row" style={{gap:6,flexWrap:'nowrap'}}><button className="btn ghostb sm" onClick={()=>setView(s)}>VIEW</button><button className="btn ghostb sm" onClick={()=>act('reset',s)}>RESET</button><button className="btn red sm" onClick={()=>act('del',s)}>DEL</button></td></tr>)}
    </tbody></table>{!list.length&&<p className="mut" style={{padding:16}}>No players yet. Add one above or import a CSV.</p>}</div></div></>
  :<div className="card"><div className="tw"><table><thead><tr><th>Rank</th><th>Name</th><th>Class</th><th>R1 /50</th><th>R2 /100</th><th>Total</th><th>Time</th><th>Status</th></tr></thead><tbody>
   {board.map((s,i)=><tr key={s.id} className={'r'+(i+1)}><td className="rank">{i+1}</td><td>{s.name}</td><td>{s.class}</td><td>{s.mcq_score}</td><td>{s.coding_score}</td><td><b>{tot(s)}</b></td><td>{fmt(dur(s))}</td><td><span className={'tag '+(s.status==='submitted'?'s':'p')}>{s.status.replace('_',' ')}</span></td></tr>)}
   </tbody></table>{!board.length&&<p className="mut" style={{padding:16}}>Nobody has started yet.</p>}</div><p className="mut" style={{fontSize:'.8rem',marginTop:10}}>Ties are broken by faster submission time. Refreshes every 10 seconds.</p></div>}
  {view&&<div className="modal" onClick={()=>setView(null)}><div className="card" onClick={e=>e.stopPropagation()}>
   <div className="row sp"><h3>{view.name} · {view.class}</h3><button className="btn ghostb sm" onClick={()=>setView(null)}>CLOSE</button></div>
   <p className="mut" style={{margin:'8px 0 16px'}}>Total <b style={{color:'var(--g)'}}>{tot(view)}</b> · Round 1: {view.mcq_score}/50 · Round 2: {view.coding_score}/100{view.coding_detail&&` (${view.coding_detail.passed}/${view.coding_detail.total} tests)`} · Time {fmt(dur(view))}</p>
   <h4>Round 1 answers</h4>
   {view.mcq?d.mcq.map((m,i)=>{const a=view.mcq[i],ok=a===m.a;return <div key={i} style={{margin:'10px 0'}}><pre style={{marginBottom:4}}>{m.q}</pre>
    <span className={ok?'pass':'bad'}>{ok?'Correct':'Wrong'}: {a==null?'no answer':m.o[a]}</span>{!ok&&<span className="mut"> · answer: {m.o[m.a]}</span>}</div>}):<p className="mut">Not answered yet.</p>}
   <h4 style={{marginTop:18}}>Round 2 · {d.coding[view.coding_q]}</h4><pre style={{marginTop:8,maxHeight:300}}>{view.code||'No code saved.'}</pre></div></div>}
 </div>}
