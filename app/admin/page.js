'use client';
import {useEffect,useState,useRef} from 'react';
import Brand from '@/components/Brand';import {VBars,HBars,Scatter} from '@/components/Charts';
import {api,CLASSES} from '@/lib/client';import {tot,tm,fmt,avg,clock,lines} from '@/lib/stats';
const TABS=['overview','students','leaderboard','credentials'];
export default function Admin(){
 const [auth,setAuth]=useState(null);const [pw,setPw]=useState('');const [d,setD]=useState({students:[],mcq:[],coding:[]});
 const [tab,setTab]=useState('overview');const [name,setName]=useState('');const [cls,setCls]=useState(CLASSES[0]);
 const [msg,setMsg]=useState('');const [view,setView]=useState(null);const [q,setQ]=useState('');const [fc,setFc]=useState('');const [fs,setFs]=useState('');const f=useRef();const [topN,setTopN]=useState(40);
 async function load(){const x=await api('admin/students');if(x.status===401)return setAuth(false);setAuth(true);if(!x.ok||!x.students)return setMsg(x.error||'Could not load students');setD(x)}
 useEffect(()=>{api('admin/logout',{}).then(()=>setAuth(false))},[]);
 useEffect(()=>{if(!auth)return;const t=setInterval(load,10000);return()=>clearInterval(t)},[auth]);
 async function login(e){e.preventDefault();const x=await api('admin/login',{password:pw});if(x.ok)load();else setMsg(x.error)}
 async function add(rows){const x=await api('admin/students',{rows});setMsg(x.error||`Added ${x.added}${x.bad?`, skipped ${x.bad} (bad name/class)`:''}`);load()}
 function csv(e){const fl=e.target.files[0];if(!fl)return;const rd=new FileReader();
  rd.onload=()=>{const rows=rd.result.split(/\r?\n/).map(l=>l.split(',').map(c=>c.trim().replace(/^"|"$/g,''))).filter(r=>r[0]).map(r=>({name:r[0],class:r[1]}));
   if(rows[0]&&rows[0].name.toLowerCase()==='name')rows.shift();add(rows)};rd.readAsText(fl);e.target.value=''}
 const dl=(txt,file)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'}));a.download=file;a.click()};
 const Q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
 function expCred(){dl('name,class,username,password\n'+d.students.map(s=>[s.name,s.class,s.username,s.password].map(Q).join(',')).join('\n'),'first-byte-credentials.csv')}
 function expRes(){const H='rank,name,class,username,status,round1_score,round2_score,total,tests_passed,round1_time_s,round2_time_s,total_time_s,runs,violations,started_at,submitted_at';
  dl(H+'\n'+board.map((s,i)=>{const t=tm(s);return [i+1,s.name,s.class,s.username,s.status,s.mcq_score,s.coding_score,tot(s),s.coding_detail?`${s.coding_detail.passed}/${s.coding_detail.total}`:'',t.r1,t.r2,t.all,s.runs,s.violation_count||0,s.started_at,s.submitted_at].map(Q).join(',')}).join('\n'),'first-byte-results.csv')}
 async function act(m,s){if(m==='del'&&!confirm(`Delete ${s.name}?`))return;if(m==='reset'&&!confirm(`Reset ${s.name}? Their answers are wiped and they can play again.`))return;
  m==='del'?await api('admin/students?id='+s.id,null,'DELETE'):await api('admin/reset',{id:s.id});load()}
 const S=d.students,done=S.filter(s=>s.status==='submitted'),live=S.filter(s=>s.status==='in_progress');
 const board=[...S.filter(s=>s.status!=='new')].sort((a,b)=>tot(b)-tot(a)||(tm(a).all??9e9)-(tm(b).all??9e9));
 if(auth===null)return <main className="center"><p className="mut">Loading...</p></main>;
 if(!auth)return <main className="center"><Brand small/><form className="card login" onSubmit={login}><label className="lbl" htmlFor="ap">Admin password</label>
  <input id="ap" className="inp" type="password" value={pw} onChange={e=>setPw(e.target.value)} required/>{msg&&<p className="err">{msg}</p>}<button className="btn full">ENTER</button></form></main>;
 const times=done.map(s=>tm(s).all).filter(x=>x!=null);
 const hist=Array.from({length:10},(_,i)=>({label:`${i*15}+`,v:done.filter(s=>Math.min(9,Math.floor(tot(s)/15))===i).length}));
 const classRows=CLASSES.map(c=>{const x=done.filter(s=>s.class===c);return {label:c,v:Math.round(avg(x.map(tot))),max:150,note:`${x.length}/${S.filter(s=>s.class===c).length} submitted`}});
 const withMcq=S.filter(s=>s.mcq);
 const mcqAcc=d.mcq.map((m,i)=>({label:'Q'+(i+1),v:withMcq.length?Math.round(100*withMcq.filter(s=>s.mcq[i]===m.a).length/withMcq.length):0}));
 const probRows=d.coding.map((t,i)=>{const x=done.filter(s=>s.coding_q===i);return {label:t,v:Math.round(avg(x.map(s=>s.coding_score))),max:100,n:x.length,note:`${x.length} player${x.length===1?'':'s'}`}}).filter(r=>r.n);
 const pts=done.filter(s=>tm(s).all!=null).map(s=>({x:tm(s).all/60,y:tot(s),t:`${s.name}: ${tot(s)} pts in ${fmt(tm(s).all)}`}));
 const list=S.filter(s=>(s.name+s.class+s.username).toLowerCase().includes(q.toLowerCase())&&(!fc||s.class===fc)&&(!fs||s.status===fs));
 const st=s=><span className={'tag '+(s.status==='submitted'?'s':s.status==='in_progress'?'p':'')}>{s.status.replace('_',' ')}</span>;
 return <div className="wrap">
  <div className="top"><Brand small/><div className="row"><span className="tag s">ADMIN</span><button className="btn ghostb sm" onClick={()=>{setPw('');api('admin/logout',{}).then(()=>setAuth(false))}}>LOGOUT</button></div></div>
  <div className="tabs">{TABS.map(t=><button key={t} className={'btn sm '+(tab===t?'':'ghostb')} onClick={()=>setTab(t)}>{t.toUpperCase()}</button>)}
   <button className="btn ghostb sm" style={{marginLeft:'auto'}} onClick={expRes} disabled={!board.length}>EXPORT RESULTS</button></div>
  {tab==='overview'&&<>
   <div className="stats">
    <div className="stat">Players<b>{S.length}</b></div><div className="stat">Playing now<b>{live.length}</b></div><div className="stat">Submitted<b>{done.length}</b></div><div className="stat">With violations<b style={S.some(s=>s.violation_count)?{color:'#ff5c5c'}:null}>{S.filter(s=>s.violation_count>0).length}</b></div>
    <div className="stat">Not started<b>{S.length-live.length-done.length}</b></div><div className="stat">Average score<b>{done.length?Math.round(avg(done.map(tot))):0}</b></div>
    <div className="stat">Top score<b>{board[0]?tot(board[0]):0}</b></div><div className="stat">Average time<b style={{fontSize:'.9rem'}}>{fmt(times.length?Math.round(avg(times)):null)}</b></div>
    <div className="stat">Fastest finish<b style={{fontSize:'.9rem'}}>{fmt(times.length?Math.min(...times):null)}</b></div></div>
   <div className="card" style={{marginTop:16}}><h4>Live players</h4><p className="sub">Currently inside the challenge</p>
    <div className="tw"><table><thead><tr><th>Name</th><th>Class</th><th>Stage</th><th>Elapsed</th><th>Runs</th><th>Code lines</th><th>Viol.</th></tr></thead><tbody>
    {live.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.class}</td><td><span className="tag p">{s.mcq?'Round 2':'Round 1'}</span></td><td className="mono">{fmt(Math.round((Date.now()-new Date(s.started_at))/1000))}</td><td>{s.runs||0}</td><td>{lines(s.code)}</td><td>{(x=>x?<b style={{color:'#ff5c5c'}}>{x}</b>:0)(s.violation_count)}</td></tr>)}</tbody></table>
    {!live.length&&<p className="mut" style={{padding:12}}>Nobody is playing right now.</p>}</div></div>
   <div className="charts">
    <div className="card"><h4>Score distribution</h4><p className="sub">Submitted players by total score (out of 150)</p><VBars data={hist}/></div>
    <div className="card"><h4>Class-wise average score</h4><p className="sub">Average total of submitted players</p><HBars rows={classRows}/></div>
    <div className="card"><h4>Round 1 accuracy per question</h4><p className="sub">% of players who answered correctly</p><VBars data={mcqAcc}/></div>
    <div className="card"><h4>Coding problem performance</h4><p className="sub">Average Round 2 score per problem</p><HBars rows={probRows}/></div>
    <div className="card"><h4>Time vs score</h4><p className="sub">Each dot is one submitted player</p><Scatter pts={pts}/></div></div></>}
  {tab==='students'&&<>
   <div className="card" style={{marginBottom:18}}><div className="addgrid">
    <div><label className="lbl" htmlFor="n">Student name</label><input id="n" className="inp" value={name} onChange={e=>setName(e.target.value)}/></div>
    <div><label className="lbl" htmlFor="c">Class</label><select id="c" className="inp" value={cls} onChange={e=>setCls(e.target.value)}>{CLASSES.map(c=><option key={c}>{c}</option>)}</select></div>
    <button className="btn" disabled={!name.trim()} onClick={()=>{add([{name,class:cls}]);setName('')}}>ADD PLAYER</button></div>
    <div className="row" style={{marginTop:16}}><button className="btn ghostb sm" onClick={()=>f.current.click()}>IMPORT CSV</button><input ref={f} type="file" accept=".csv,text/csv" hidden onChange={csv}/><button className="btn ghostb sm" onClick={async()=>{if(!confirm('Reset every player who is marked submitted but never actually started? They will be able to log in and play.'))return;const r=await api('admin/repair');alert(r.error||('Fixed '+r.fixed+' player(s).'));load()}}>FIX WRONGLY SUBMITTED</button>
     <button className="btn ghostb sm" onClick={expCred} disabled={!S.length}>EXPORT CREDENTIALS</button><span className="mut" style={{fontSize:'.8rem'}}>CSV columns: name, class (e.g. Arun K, BCA A)</span>{msg&&<span className="ok">{msg}</span>}</div></div>
   <div className="card"><div className="filters"><input className="inp" placeholder="Search name, class or username" value={q} onChange={e=>setQ(e.target.value)}/>
    <select className="inp" value={fc} onChange={e=>setFc(e.target.value)}><option value="">All classes</option>{CLASSES.map(c=><option key={c}>{c}</option>)}</select>
    <select className="inp" value={fs} onChange={e=>setFs(e.target.value)}><option value="">All status</option><option value="new">new</option><option value="in_progress">in progress</option><option value="submitted">submitted</option></select></div>
    <div className="tw"><table><thead><tr><th>Name</th><th>Class</th><th>Username</th><th>Password</th><th>Status</th><th>R1</th><th>R1 time</th><th>R2</th><th>R2 time</th><th>Total time</th><th>Runs</th><th>Viol.</th><th>Total</th><th/></tr></thead><tbody>
    {list.map(s=>{const t=tm(s);return <tr key={s.id}><td>{s.name}</td><td>{s.class}</td><td className="mono">{s.username}</td><td className="mono">{s.password}</td><td>{st(s)}</td>
     <td>{s.mcq?s.mcq_score:'-'}</td><td className="mono">{fmt(t.r1)}</td><td>{s.status==='submitted'?s.coding_score:'-'}</td><td className="mono">{fmt(t.r2)}</td><td className="mono">{fmt(t.all)}</td><td>{s.runs||0}</td><td style={s.violation_count?{color:'#ff5c5c',fontWeight:700}:null}>{s.violation_count||0}</td><td><b>{tot(s)}</b></td>
     <td className="row" style={{gap:6,flexWrap:'nowrap'}}><button className="btn ghostb sm" onClick={()=>setView(s)}>VIEW</button><button className="btn ghostb sm" onClick={()=>act('reset',s)}>RESET</button><button className="btn red sm" onClick={()=>act('del',s)}>DEL</button></td></tr>})}
    </tbody></table>{!list.length&&<p className="mut" style={{padding:16}}>No players match. Add one above or import a CSV.</p>}</div>
    <p className="mut" style={{fontSize:'.78rem',marginTop:10}}>Showing {list.length} of {S.length}. R1 time = login to Round 1 lock. R2 time = Round 1 lock to final submit.</p></div></>}
  {tab==='leaderboard'&&<div className="card">
   <div className="row" style={{marginBottom:12}}><label className="mut" htmlFor="tn" style={{fontSize:'.85rem'}}>Highlight top</label>
    <input id="tn" type="number" min="1" className="inp" style={{width:90}} value={topN} onChange={e=>setTopN(Math.max(1,+e.target.value||1))}/><span className="mut" style={{fontSize:'.8rem'}}>players (dashed line marks the cut)</span></div>
   <div className="tw"><table><thead><tr><th>Rank</th><th>Name</th><th>Class</th><th>R1 /50</th><th>R2 /100</th><th>Total</th><th>Tests</th><th>Runs</th><th>Lines</th><th>Viol.</th><th>R1 time</th><th>R2 time</th><th>Total time</th><th>Status</th></tr></thead><tbody>
   {board.map((s,i)=>{const t=tm(s);return <tr key={s.id} className={`${i<topN?'in':'out'} ${i===topN-1?'cut':''} r${i+1}`} onClick={()=>setView(s)} style={{cursor:'pointer'}}><td className="rank">{i+1}</td><td>{s.name}</td><td>{s.class}</td><td>{s.mcq_score}</td><td>{s.coding_score}</td>
    <td><b>{tot(s)}</b><div className="mbar"><i style={{width:(100*tot(s)/150)+'%'}}/></div></td><td>{s.coding_detail?`${s.coding_detail.passed}/${s.coding_detail.total}`:'-'}</td><td>{s.runs||0}</td><td>{lines(s.code)}</td><td>{(x=>x?<b style={{color:'#ff5c5c'}}>{x}</b>:0)(s.violation_count)}</td>
    <td className="mono">{fmt(t.r1)}</td><td className="mono">{fmt(t.r2)}</td><td className="mono">{fmt(t.all)}</td><td>{st(s)}</td></tr>})}
   </tbody></table>{!board.length&&<p className="mut" style={{padding:16}}>Nobody has started yet.</p>}</div><p className="mut" style={{fontSize:'.8rem',marginTop:10}}>Ties are broken by faster total time. Click a row for details. Refreshes every 10 seconds.</p></div>}
  {tab==='credentials'&&<div className="card"><div className="filters"><select className="inp" value={fc} onChange={e=>setFc(e.target.value)}><option value="">All classes</option>{CLASSES.map(c=><option key={c}>{c}</option>)}</select>
   <button className="btn sm" onClick={()=>window.print()} disabled={!S.length}>PRINT CARDS</button><button className="btn ghostb sm" onClick={expCred} disabled={!S.length}>EXPORT CSV</button></div>
   <div className="pa"><div className="cgrid">{S.filter(x=>!fc||x.class===fc).map(x=><div className="ccard" key={x.id}><b>FIRST BYTE</b><div className="cn">{x.name}</div><div>{x.class}</div><div className="mono">User: <b>{x.username}</b></div><div className="mono">Pass: <b>{x.password}</b></div></div>)}</div></div>
   {!S.length&&<p className="mut" style={{padding:16}}>No players yet.</p>}</div>}
  {view&&(()=>{const v=S.find(x=>x.id===view.id)||view,t=tm(v);return <div className="modal" onClick={()=>setView(null)}><div className="card" onClick={e=>e.stopPropagation()}>
   <div className="row sp"><h3>{v.name} · {v.class}</h3><button className="btn ghostb sm" onClick={()=>setView(null)}>CLOSE</button></div>
   <p className="mut" style={{margin:'8px 0'}}>{v.username} · {st(v)} · Problem: {d.coding[v.coding_q]}</p>
   <div className="tl"><div>Total score<b style={{color:'var(--g)'}}>{tot(v)} / 150</b></div><div>Round 1<b>{v.mcq_score} / 50</b></div><div>Round 2<b>{v.coding_score} / 100</b></div><div>Run clicks<b>{v.runs||0}</b></div><div>Code lines<b>{lines(v.code)}</b></div><div>Violations<b style={v.violation_count?{color:'#ff5c5c'}:null}>{v.violation_count||0}</b></div></div>
   <div className="tl"><div>Started<b>{clock(v.started_at)}</b></div><div>Round 1 locked<b>{clock(v.r1_done_at)}</b></div><div>Submitted<b>{clock(v.submitted_at)}</b></div><div>Round 1 time<b>{fmt(t.r1)}</b></div><div>Round 2 time<b>{fmt(t.r2)}</b></div><div>Total time<b>{fmt(t.all)}</b></div></div>
   {(v.violations||[]).length>0&&<><h4>Screen-leave violations</h4><ul className="mut" style={{margin:'8px 0 16px',paddingLeft:18}}>{v.violations.map((x,i)=><li key={i}>{new Date(x.t).toLocaleTimeString()} — {({tab_hidden:'switched tab / minimized',window_blur:'clicked away from window',left_fullscreen:'left full screen'})[x.type]||x.type}</li>)}</ul></>}
   <h4>Hidden tests</h4><p style={{margin:'8px 0 16px'}}>{v.coding_detail?.tests?.length?v.coding_detail.tests.map((ok,i)=><span key={i} className={'chip '+(ok?'y':'n')} title={ok?'passed':'failed'}>{ok?'✓':'✕'}</span>):<span className="mut">Not graded yet.</span>}</p>
   <h4>Round 1 answers</h4>
   {v.mcq?d.mcq.map((m,i)=>{const a=v.mcq[i],ok=a===m.a;return <div key={i} style={{margin:'10px 0'}}><pre style={{marginBottom:4}}>{m.q}</pre>
    <span className={ok?'pass':'bad'}>{ok?'Correct':'Wrong'}: {a==null?'no answer':m.o[a]}</span>{!ok&&<span className="mut"> · answer: {m.o[m.a]}</span>}</div>}):<p className="mut">Not answered yet.</p>}
   <h4 style={{marginTop:18}}>Round 2 code</h4><pre style={{marginTop:8,maxHeight:300}}>{v.code||'No code saved.'}</pre></div></div>})()}
 </div>}
