'use client';
import {useState} from 'react';import {useRouter} from 'next/navigation';
import Brand from '@/components/Brand';import {Chase} from '@/components/Sprites';import {api} from '@/lib/client';
export default function Login(){
 const r=useRouter();const [u,setU]=useState('');const [p,setP]=useState('');const [e,setE]=useState('');const [b,setB]=useState(false);
 async function go(ev){ev.preventDefault();setB(true);setE('');const d=await api('login',{username:u,password:p});
  if(d.ok)r.push('/play');else{setE(d.error||'Login failed');setB(false)}}
 return <main className="center">
  <Brand/>
  <div style={{width:'100%'}}><Chase/><div className="cross"/></div>
  <form className="card login" onSubmit={go}>
   <label className="lbl" htmlFor="u">Username</label>
   <input id="u" className="inp" value={u} onChange={x=>setU(x.target.value)} autoComplete="off" required/>
   <label className="lbl" htmlFor="p">Password</label>
   <input id="p" className="inp" type="password" value={p} onChange={x=>setP(x.target.value)} required/>
   {e&&<p className="err" role="alert">{e}</p>}
   <button className="btn full" disabled={b}>{b?'LOADING...':'PRESS START'}</button>
   <p className="mut" style={{fontSize:'.78rem',marginTop:16,textAlign:'center'}}>One attempt only. Once you submit, you can’t re-enter.</p>
  </form></main>}
