export function VBars({data,height=170}){
 const max=Math.max(1,...data.map(d=>d.v));
 return <div className="vb" style={{height}} role="img" aria-label="Bar chart">{data.map((d,i)=><div className="vb-col" key={i} title={`${d.label}: ${d.v}`}>
  <span className="vb-v">{d.v}</span><div className="vb-track"><div className="vb-bar" style={{height:(100*d.v/max)+'%'}}/></div><span className="vb-l">{d.label}</span></div>)}</div>}
export const HBars=({rows,suffix=''})=><div className="hb">{rows.length?rows.map((r,i)=><div className="hb-r" key={i}>
 <div className="hb-h"><span>{r.label}</span><span className="mut">{r.v}{suffix}{r.note?` · ${r.note}`:''}</span></div>
 <div className="hb-t"><div className="hb-b" style={{width:Math.min(100,100*r.v/(r.max||1))+'%'}}/></div></div>):<p className="mut">No data yet.</p>}</div>;
export function Scatter({pts,ymax=150}){
 const W=420,H=230,p=34,xm=Math.max(10,Math.ceil(Math.max(0,...pts.map(q=>q.x))/10)*10);
 const X=v=>p+(v/xm)*(W-p-12),Y=v=>H-p-(v/ymax)*(H-p-12);
 return <svg viewBox={`0 0 ${W} ${H}`} className="sc" role="img" aria-label="Time taken versus score">
  {[0,.25,.5,.75,1].map(t=><g key={t}><line x1={p} x2={W-12} y1={Y(t*ymax)} y2={Y(t*ymax)} stroke="#1d3a12"/>
   <text x={p-6} y={Y(t*ymax)+3} textAnchor="end" fill="#7f927a" fontSize="9">{Math.round(t*ymax)}</text></g>)}
  {[0,.5,1].map(t=><text key={t} x={X(t*xm)} y={H-p+14} textAnchor="middle" fill="#7f927a" fontSize="9">{Math.round(t*xm)}m</text>)}
  <text x={W/2} y={H-4} textAnchor="middle" fill="#7f927a" fontSize="9">time taken (minutes)</text>
  <text x="10" y={H/2} fill="#7f927a" fontSize="9" transform={`rotate(-90 10 ${H/2})`} textAnchor="middle">score</text>
  {pts.map((q,i)=><circle key={i} cx={X(q.x)} cy={Y(q.y)} r="5" fill="#7cff1a" fillOpacity=".75" stroke="#7cff1a"><title>{q.t}</title></circle>)}
  {!pts.length&&<text x={W/2} y={H/2} textAnchor="middle" fill="#7f927a" fontSize="11">No submissions yet</text>}</svg>}
