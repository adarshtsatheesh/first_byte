import fs from 'fs';
export const CLASSES=['BCA A','BCA B','BCA C','BCA D','BSC CS','BSC IT','BSC AI'];
// Questions live in questions.json (local) or the QUESTIONS_JSON secret (hosted), so they never sit in a public repo.
const ok=x=>x&&Array.isArray(x.MCQ)&&Array.isArray(x.CODING)&&x.CODING.length>0;
function load(){
 const tries=[];
 const env=(process.env.QUESTIONS_JSON||'').trim();
 if(env)tries.push(['QUESTIONS_JSON',()=>JSON.parse(env)]);
 tries.push(['questions.json',()=>JSON.parse(fs.readFileSync(process.cwd()+'/questions.json','utf8'))]);
 const errs=[];
 for(const [src,f] of tries){
  try{const x=f();if(ok(x)){if(errs.length)console.warn('Questions loaded from '+src+' after: '+errs.join('; '));return {x,err:null}}errs.push(src+' has no CODING problems')}
  catch(e){errs.push(src+': '+e.message)}
 }
 const err='Questions not loaded ('+errs.join('; ')+'). Fix QUESTIONS_JSON (must be the full, valid contents of questions.json) or add questions.json.';
 console.error(err);return {x:{MCQ:[],CODING:[]},err};
}
const R=load();
export const MCQ=R.x.MCQ,CODING=R.x.CODING,QUESTIONS_ERROR=R.err;
