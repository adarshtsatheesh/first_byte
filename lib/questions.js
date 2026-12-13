import fs from 'fs';
export const CLASSES=['BCA A','BCA B','BCA C','BCA D','BSC CS','BSC IT','BSC AI'];
// Questions live in questions.json (local) or the QUESTIONS_JSON secret (hosted), so they never sit in a public repo.
let X={MCQ:[],CODING:[]};
try{X=JSON.parse(process.env.QUESTIONS_JSON||fs.readFileSync(process.cwd()+'/questions.json','utf8'))}
catch{console.warn('No questions found: add questions.json or set QUESTIONS_JSON')}
export const MCQ=X.MCQ,CODING=X.CODING;
