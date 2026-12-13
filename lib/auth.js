import crypto from 'crypto';import {cookies} from 'next/headers';
const sig=p=>crypto.createHmac('sha256',process.env.SESSION_SECRET||'dev').update(p).digest('base64url');
export function read(n){const v=cookies().get(n)?.value;if(!v)return null;const [p,s]=v.split('.');if(!s||s!==sig(p))return null;
 try{const o=JSON.parse(Buffer.from(p,'base64url'));return o.exp>Date.now()?o:null}catch{return null}}
export function set(n,o){const p=Buffer.from(JSON.stringify({...o,exp:Date.now()+864e5})).toString('base64url');
 cookies().set(n,p+'.'+sig(p),{httpOnly:true,sameSite:'lax',path:'/',secure:process.env.COOKIE_SECURE?process.env.COOKIE_SECURE==='true':!!process.env.VERCEL})}
