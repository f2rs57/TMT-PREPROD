/* R77 CAPTCHA retry qualification. Fictitious provider and REST, no external traffic. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8'),start=src.indexOf('const TMTAuthCaptcha=(()=>{'),end=src.indexOf('// R74 candidate:',start);
assert(start>=0&&end>start);const code=src.slice(start,end);
function fixture(mode){
 const posts=[],removed=[],logs=[],callbacks=[];let loads=0,renders=0,readyCalls=0,dialog=null;
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.style={};this.events={};this.open=false;this.isConnected=true;}
  setAttribute(){}
  append(...children){this.children.push(...children);}
  addEventListener(name,fn){this.events[name]=fn;}
  focus(){}
  showModal(){this.open=true;}
  close(){this.open=false;this.events.close?.();}
  remove(){this.isConnected=false;}
 }
 const retryTimer=(fn,ms)=>setTimeout(fn,ms===15000||ms===1200?5:ms);
 const win={},doc={activeElement:new Element('button'),createElement:tag=>new Element(tag),body:{append(el){dialog=el;}},head:{append(el){
  loads++;queueMicrotask(()=>{
   if(mode==='diag-error')return el.onerror?.();
   if(mode==='diag-timeout')return;
   if(mode==='diag-init')return el.onload?.();
   if(mode==='diag-ready'){win.turnstile={ready(){throw Error('fixture');}};return el.onload?.();}
   if(mode==='ready-fallback'){win.turnstile={...provider,ready(){throw Error('fixture');}};return el.onload?.();}
   if(mode==='diag-stall'){win.turnstile={ready(){}};return el.onload?.();}
   if(['script','warm-fail'].includes(mode)&&loads===1){el.onerror?.();return;}win.turnstile=provider;el.onload?.();});
 }}};
 const provider={ready(fn){readyCalls++;queueMicrotask(fn);},render(host,opts){
  assert.equal(opts.retry,'never');assert.equal(opts['response-field'],false);assert.equal(opts.action,'login');const attempt=++renders,id='widget-'+attempt;callbacks.push(opts);
  queueMicrotask(()=>{
   if(mode==='permanent'){opts['error-callback']('110200');return;}
   if(mode==='unsupported'){opts['unsupported-callback']();return;}
   if(mode==='invalid'){opts.callback('');return;}
   if(mode==='persistent'){opts['error-callback']('600010');return;}
   if(mode==='cancel'&&attempt===1){opts['error-callback']('200500');dialog.children.at(-1).children.at(-1).onclick();return;}
   if(mode==='transient'&&attempt===1){opts['error-callback']('200500');opts['error-callback']('200500');return;}
   if(mode==='expired'&&attempt===1){opts['expired-callback']();return;}
   if(mode==='timeout'&&attempt===1){opts['timeout-callback']();return;}
   if(attempt===2)callbacks[0].callback('stale-fixture-token');
   opts.callback('fresh-fixture-token-'+attempt);
  });return id;
 },remove(id){assert(!removed.includes(id),'widget removed twice');removed.push(id);}};
 if(!mode.startsWith("diag-")&&!['script','warm','warm-fail','warm-concurrent','ready-fallback'].includes(mode))win.turnstile=provider;
 const auth=new Function('window','document','navigator','localDemo','prodHost','TMTI18n','request','setTimeout','clearTimeout','console',code+';return {auth,warm:TMTAuthCaptcha.warm};')(
  win,doc,{onLine:true},false,()=>true,{lang:'en'},async(p,opts)=>{posts.push({p,opts});if(mode==='server')throw Object.assign(Error('fixture rejection'),{status:400,code:'captcha_failed'});return {ok:true};},retryTimer,clearTimeout,{warn:(...args)=>logs.push(args)});
 return {warm:auth.warm,run:()=>auth.auth('token?grant_type=password',{email:'fixture@example.invalid',password:'fictional'}),posts,removed,logs,get loads(){return loads},get renders(){return renders},get readyCalls(){return readyCalls},get dialog(){return dialog}};
}
(async()=>{
 const fallback=fixture('ready-fallback');
 assert.deepEqual(await fallback.run(),{ok:true});
 assert.equal(fallback.loads,1);assert.equal(fallback.renders,1);assert.equal(fallback.posts.length,1);
 assert.equal(fallback.posts[0].opts.body.gotrue_meta_security.captcha_token,'fresh-fixture-token-1');
 console.log('PASS R86 CAPTCHA ready fallback');
 for(const [mode,stage] of Object.entries({error:'script-load-error',timeout:'script-timeout',init:'script-api-missing',ready:'script-ready-error',stall:'script-init-timeout'})){
  const f=fixture('diag-'+mode);
  await assert.rejects(f.run(),new RegExp('TMT CAPTCHA: '+stage));
  assert.equal(f.loads,2);assert.equal(f.logs.length,2);assert.equal(f.renders,0);assert.equal(f.posts.length,0);assert.equal(f.dialog.open,false);
  console.log('PASS R84 CAPTCHA',stage);
 }
 for(const mode of ['transient','script','expired','timeout','normal','permanent','persistent','unsupported','invalid','cancel','server']){
  const f=fixture(mode),success=['transient','script','expired','timeout','normal'].includes(mode);
  if(success)assert.deepEqual(await f.run(),{ok:true});
  else await assert.rejects(f.run(),e=>mode==='cancel'?e.code==='tmt_captcha_cancelled':mode==='server'?e.code==='captcha_failed':e.code==='tmt_captcha_unavailable'&&e.message.includes('TMT CAPTCHA:'));
  await new Promise(r=>setTimeout(r,12));
  const retries=['transient','expired','timeout','persistent'].includes(mode)?2:1;
  assert.equal(f.renders,retries,mode);assert.equal(f.loads,mode==='script'?2:0,mode);assert.equal(f.removed.length,f.renders,mode);
  assert.equal(f.posts.length,success||mode==='server'?1:0,mode);
  if(f.posts.length)assert.equal(f.posts[0].opts.body.gotrue_meta_security.captcha_token,'fresh-fixture-token-'+retries,mode);
  assert.equal(f.dialog.isConnected,false,mode);assert.equal(f.dialog.open,false,mode);
  for(const entry of f.logs){assert.equal(entry.length,3);assert.equal(entry[0],'TMT CAPTCHA:');assert(/^(?:[0-9]{6}|code absent)$/.test(entry[2]));}
  assert(!JSON.stringify(f.logs).includes('fixture-token'));console.log('PASS R77 CAPTCHA',mode);
 }
 for(const mode of ['warm','warm-fail','warm-concurrent']){
  const f=fixture(mode),warm=f.warm();assert.equal(f.renders,0);assert.equal(f.posts.length,0);assert.equal(f.dialog,null);
  if(mode==='warm-concurrent'){const [ready,result]=await Promise.all([warm,f.run()]);assert.equal(ready,true);assert.deepEqual(result,{ok:true});}
  else{assert.equal(await warm,mode!=='warm-fail');assert.equal(f.renders,0);assert.equal(f.posts.length,0);assert.equal(f.dialog,null);assert.deepEqual(await f.run(),{ok:true});}
  assert.equal(f.loads,mode==='warm-fail'?2:1,mode);assert.equal(f.renders,1);assert.equal(f.posts.length,1);assert.equal(f.removed.length,1);console.log('PASS R79 CAPTCHA ready API',mode);
 }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
