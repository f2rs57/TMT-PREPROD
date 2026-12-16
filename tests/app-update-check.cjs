const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const config=fs.readFileSync('preprod-config.js','utf8');
const self={};vm.runInNewContext(config.replace(/base:'[^']*',key:'[^']*',origin:'[^']*'/,"base:'https://testabc.supabase.co',key:'sb_publishable_fake',origin:'https://f2rs57.github.io'"),{self,URL,atob});
assert(self.TMTPreprod.valid);assert(self.TMTPreprod.pathOK('/TMT-Preproduction/'));assert(!self.TMTPreprod.pathOK('/TMT-PREPROD/'));assert(!self.TMTPreprod.pathOK('/TMT-TeamMatchupTool/'));assert(!self.TMTPreprod.pathOK('/TMT-Preproduction-fake/'));assert(!self.TMTPreprod.pathOK('/'));
let handler,windows,skips=0;const worker={location:{href:'https://f2rs57.github.io/TMT-Preproduction/sw.js'},registration:{scope:'https://f2rs57.github.io/TMT-Preproduction/'},addEventListener:(type,fn)=>{if(type==='message')handler=fn},clients:{matchAll:async()=>windows},skipWaiting:async()=>{skips++}};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self:worker,URL,importScripts:()=>{}});
const c={id:'a',url:worker.registration.scope,frameType:'top-level'};async function run(list){windows=list;let result,task;handler({data:{type:'TMT_ACTIVATE_UPDATE'},source:c,ports:[{postMessage:r=>result=r}],waitUntil:p=>task=p});await task;return result;}
(async()=>{assert.equal((await run([c,{id:'b',url:c.url}])).ok,false);assert.equal(skips,0);assert.equal((await run([c,{id:'b',url:'https://f2rs57.github.io/TMT-TeamMatchupTool/'}])).ok,true);assert.equal(skips,1);assert.equal((await run([])).ok,false);assert.equal(skips,1);for(const page of ['strategy-preview.html','pairing-preview.html']){assert.equal((await run([c,{id:'b',url:c.url+page,frameType:'nested'}])).ok,true);assert.equal((await run([c,{id:'b',url:c.url+page,frameType:'top-level'}])).ok,false);}
assert.equal((await run([c,{id:'b',url:c.url+'index.html',frameType:'nested'}])).ok,false);
assert.equal((await run([c,{id:'b',url:c.url+'strategy-preview.html'}])).ok,false);
assert.equal(skips,3);console.log('5 scope assertions and 9 activation cases passed');})().catch(e=>{console.error(e);process.exit(1)});
