export const CLASSES=['BCA A','BCA B','BCA C','BCA D','BSC CS','BSC IT','BSC AI'];
export const api=async(p,b,m)=>{const r=await fetch('/api/'+p,b||m?{method:m||'POST',headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}:{});
 let d={};try{d=await r.json()}catch{}return {ok:r.ok,status:r.status,...d}};
