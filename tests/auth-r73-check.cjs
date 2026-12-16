/* R73 Auth regressions. All services are fictional; no network, account or actual token. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8');
const extract=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)};
const hosted=extract('async function enterFreshHostedDemo()','async function startDynamicDemo()');
const wrapper=extract('async function auth(path,body,preparedCaptcha=null)','async function acceptSession(j)');
const prefix='fixture:',hash='b'.repeat(64),marker=prefix+'demo:'+hash+':demo-signup-pending';
function fixture({error=null,cancel=false,existing=false,late=false,allowed=true}={}){
 const calls=[],storage={};
 Object.defineProperties(storage,{setItem:{value:(k,v)=>{storage[k]=v;calls.push(k===marker?'marker':'session')}},removeItem:{value:k=>{delete storage[k];calls.push('remove')}},getItem:{value:k=>storage[k]??null}});
 const fn=new Function('navigator','dynamicDemo','demoFreshEligible','prodHost','demoHash','prefix','prepareHostedStorage','localStorage','sessionStorage','request','TMTAuthCaptcha','auth','TMTMigration','recoveryMessage','existing','offlineText','let session=existing?{user:{id:"fixture"}}:null,demoPersistent=false,BASE="fixture",sessionKey="session";'+hosted+';return enterFreshHostedDemo;')(
 {onLine:true,locks:{request:async(k,f)=>f()}},'a'.repeat(64),true,()=>true,hash,prefix,async()=>{},storage,{},async()=>{calls.push('precheck');return allowed},
 {verify:async()=>{calls.push('captcha');if(cancel)throw Error('cancel');if(late)storage[prefix+'demo:'+hash+':other']='keep';return 'synthetic'}},
 async(p,b,t)=>{calls.push('signup');assert.equal(t,'synthetic');if(error)throw error;return {access_token:'synthetic',refresh_token:'synthetic',user:{id:'fixture',is_anonymous:true},expires_at:100}},
 {projectSession:()=>true},()=>'recovery',existing,()=>'offline');
 return {fn,calls,storage};
}
(async()=>{
 let a=fixture();assert.equal(await a.fn(),true);assert.deepEqual(a.calls,['precheck','captcha','marker','signup','session','remove']);
 a=fixture({cancel:true});await assert.rejects(a.fn(),/cancel/);assert.deepEqual(a.calls,['precheck','captcha']);assert.equal(a.storage[marker],undefined);
 a=fixture({late:true});await assert.rejects(a.fn(),e=>e.status===409);assert(!a.calls.includes('signup'));assert.equal(a.storage[marker],undefined);
 a=fixture({existing:true});assert.equal(await a.fn(),true);assert.deepEqual(a.calls,[]);
 a=fixture({allowed:false});assert.equal(await a.fn(),false);assert.deepEqual(a.calls,['precheck']);
 for(const [status,code,resource,retained] of [[400,'captcha_failed','auth/signup',false],[500,'captcha_failed','auth/signup',true],[400,'captcha_failed','auth/token',true],[400,'other','auth/signup',true],[429,'over_request_rate_limit','auth/signup',true],[0,'network','auth/signup',true]]){
  a=fixture({error:Object.assign(Error('fixture rejection'),{status,code,resource})});await assert.rejects(a.fn(),/fixture rejection/);assert.equal(a.storage[marker]==='true',retained);
 }
 let calls=[],checks=[],reject=false;
 const auth=new Function('TMTAuthCaptcha','request','TMTI18n',wrapper+';return auth;')({verify:async action=>{checks.push(action);if(reject)throw Error('cancel');return 'synthetic'}},async(path,opts)=>{calls.push({path,opts});return true},{lang:'en'});
 await auth('signup',{data:{}});assert.equal(calls.at(-1).opts.body.gotrue_meta_security.captcha_token,'synthetic');
 await auth('token?grant_type=password',{email:'fixture',password:'fixture'});assert.equal(calls.at(-1).opts.body.gotrue_meta_security.captcha_token,'synthetic');
 await auth('token?grant_type=refresh_token',{refresh_token:'fixture'});assert.equal(calls.at(-1).opts.body.gotrue_meta_security,undefined);
 await auth('signup',{data:{}},'prepared');assert.deepEqual(checks,['signup','login']);assert.equal(calls.at(-1).opts.body.gotrue_meta_security.captcha_token,'prepared');
 reject=true;await assert.rejects(auth('signup',{data:{}}),/cancel/);assert.equal(calls.length,4);
 await assert.rejects(auth('signup',{data:{}},''),/Security verification missing/);assert.equal(calls.length,4);
 console.log('PASS R73 Auth: 11 hosted-entry cases and 6 wrapper cases; no network');
})().catch(e=>{console.error(e);process.exitCode=1});
