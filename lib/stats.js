export const tot=s=>(s.mcq_score||0)+(s.coding_score||0);
const sec=(a,b)=>a&&b?Math.max(0,Math.round((new Date(b)-new Date(a))/1000)):null;
export const tm=s=>({r1:sec(s.started_at,s.r1_done_at),r2:sec(s.r1_done_at,s.submitted_at),all:sec(s.started_at,s.submitted_at)});
export const fmt=t=>t==null?'-':`${Math.floor(t/60)}m ${String(t%60).padStart(2,'0')}s`;
export const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
export const clock=d=>d?new Date(d).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'}):'-';
export const lines=c=>(c||'').split('\n').filter(l=>l.trim()&&!/^\s*(\/\/|#include)/.test(l)).length;
