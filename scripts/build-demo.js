import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const sources=['public/index.html','public/style.css','public/diary-record.js','public/verification-core.js','public/diary-verification.js','public/calendar.js','public/conversation.js','public/storage.js','public/scene-form.js','public/experience-flow.js','public/diary-export.js','public/state.js','public/diary-view.js','public/sample-diaries.js','public/app.js'];
const [html,css,...scripts]=await Promise.all(sources.map(path=>readFile(new URL(path,root),'utf8')));
const samples=await Promise.all(Array.from({length:10},async(_,i)=>'data:image/jpeg;base64,'+(await readFile(new URL('public/samples/'+String(i+1).padStart(2,'0')+'.jpg',root))).toString('base64')));
const script=scripts.join('\n').replace(/^import .+;\n/gm,'').replace(/^export /gm,'').replace('const embeddedSampleImages=null;',()=> 'const embeddedSampleImages='+JSON.stringify(samples)+';').replace('const STANDALONE=false;','const STANDALONE=true;');
await writeFile(new URL('demo.html',root),html.replace('<link rel="stylesheet" href="/style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="/app.js"></script>',()=>`<script>${script}</script>`));
console.log('demo.html created');
