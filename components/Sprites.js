const MAP=['....XXXXXX....','..XXXXXXXXXX..','.XXXXXXXXXXXX.','.XXWWXXXXWWXX.','XXWWWWXXWWWWXX','XXWWBBXXWWBBXX','XXWWBBXXWWBBXX','XXXWWXXXXWWXXX','XXXXXXXXXXXXXX','XXXXXXXXXXXXXX','XXXXXXXXXXXXXX','XXXXXXXXXXXXXX','XX.XXX..XXX.XX','X...XX..XX...X'];
export function Ghost({color,size=56,delay=0}){
 return <svg className="ghost" style={{width:size,height:size,filter:`drop-shadow(0 0 12px ${color})`,animationDelay:delay+'s'}} viewBox="0 0 14 14" shapeRendering="crispEdges">
 {MAP.flatMap((r,y)=>[...r].map((c,x)=>c==='.'?null:<rect key={x+'-'+y} x={x} y={y} width="1" height="1" fill={c==='X'?color:c==='W'?'#fff':'#1a3cff'}/>))}</svg>}
export const Pac=({size=56})=><div className="pac" style={{width:size,height:size}}/>;
export const Chase=()=><div className="chase"><div className="chase-in">
 <Ghost color="#ff2a1a"/><Ghost color="#19e3e3" delay={.15}/><Ghost color="#ff8a00" delay={.3}/><Pac/></div></div>;
