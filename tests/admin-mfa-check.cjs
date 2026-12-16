/* R74 browser MFA acceptance. All services are fictional and intercepted. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),HOME='https://f2rs57.github.io/TMT-Preproduction/',API='https://testabc.supabase.co',key='tmt-preprod:testabc:v1:session';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),account=id(1),factor=id(2),challenge=id(3),expires=Math.floor(Date.now()/1000)+3600;
const jwt=aal=>[{alg:'HS256',typ:'JWT'},{sub:account,iss:API+'/auth/v1',exp:expires,role:'authenticated',aal,is_anonymous:false}].map(x=>Buffer.from(JSON.stringify(x)).toString('base64url')).join('.')+'.fixture';
const f={id:factor,status:'verified',factor_type:'totp',friendly_name:'Synthetic authenticator'},user=factors=>({id:account,is_anonymous:false,factors});
const session=aal=>({access_token:jwt(aal),refresh_token:'fixture-refresh-'+aal,expires_at:expires,user:user(aal==='aal2'?[f]:[])});
async function scenario(browser,mode,width){
 let verified=mode==='challenge',attempts=0,enrollments=0,unexpected=[],errors=[];
 const existing=mode==='resume';
 const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:'allow',locale:'fr-FR',reducedMotion:'reduce',...(existing?{storageState:{cookies:[],origins:[{origin:new URL(HOME).origin,localStorage:[{name:key,value:JSON.stringify(session('aal1'))},{name:'r74-fixture-sentinel',value:'preserve'}]}]}}:{})});
 await ctx.addInitScript(()=>{if(window===window.top){localStorage.setItem('tmt-preprod:testabc:v1:ui-language','fr');const d=Object.getOwnPropertyDescriptor(Navigator.prototype,'serviceWorker');if(d?.configurable)delete Navigator.prototype.serviceWorker;}});
 await ctx.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url()),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'},json=(v,status=200)=>route.fulfill({json:v,status,headers});
  if(u.href==='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit')return route.fulfill({contentType:'application/javascript',body:"window.turnstile={ready:f=>f(),render:(host,opts)=>{queueMicrotask(()=>opts.callback('fixture-captcha'));return 'fixture-widget'},remove:()=>{}};"});
  if(u.origin===API){
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   const p=u.pathname;
   if(p==='/auth/v1/token'){assert.equal(req.postDataJSON().gotrue_meta_security.captcha_token,'fixture-captcha');return json(session('aal1'));}
   if(p==='/auth/v1/user')return json(user(verified?[f]:[]));
   if(p==='/auth/v1/factors'){enrollments++;assert.equal(req.postDataJSON().factor_type,'totp');return json({id:factor,totp:{secret:'ABCDEFGHIJKLMNOP',qr_code:'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>'}});}
   if(p==='/auth/v1/factors/'+factor+'/challenge')return json({id:challenge});
   if(p==='/auth/v1/factors/'+factor+'/verify'){
    attempts++;const b=req.postDataJSON();assert.equal(b.challenge_id,challenge);
    if(b.code!=='123456')return json({error_code:'mfa_verification_failed',msg:'fixture error'},400);
    verified=true;return json(session('aal2'));
   }
   if(p==='/rest/v1/rpc/t9a_is_admin')return json(true);
   if(['/rest/v1/rpc/tmt_open_count_v162','/rest/v1/rpc/tmt_support_count_v163'].includes(p))return json(true);
   if(p.startsWith('/rest/v1/')){if(!req.headers().authorization?.includes(jwt('aal2'))){unexpected.push('privileged data before AAL2 '+p);return json({error_code:'42501'},403);}return json([]);}
   unexpected.push(p);return json({message:'unexpected'},403);
  }
  if(u.origin===new URL(HOME).origin&&u.pathname.startsWith(new URL(HOME).pathname)){
   const rel=decodeURIComponent(u.pathname.slice(new URL(HOME).pathname.length))||'index.html',file=path.resolve(ROOT,rel);
   if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){unexpected.push(rel);return route.fulfill({status:404,body:'Missing fixture'});}
   if(rel==='preprod-config.js'){const body=fs.readFileSync(file,'utf8').replace(/base:'[^']*',key:'[^']*',origin:'[^']*'/,"base:'"+API+"',key:'sb_publishable_fake',origin:'https://f2rs57.github.io'");return route.fulfill({body,contentType:'application/javascript',headers});}
   return route.fulfill({path:file,headers});
  }
  unexpected.push(u.origin+u.pathname);return route.abort();
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto(HOME+'?admin=1',{waitUntil:'domcontentloaded'});
  await page.locator('#loginForm').waitFor({state:'visible',timeout:20000});
  if(existing){assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).access_token,key),jwt('aal1'));assert.equal(await page.evaluate(()=>localStorage.getItem('r74-fixture-sentinel')),'preserve');assert(!(await page.locator('#app').isVisible()));}
  await page.locator('#email').fill('fixture@example.invalid');await page.locator('#password').fill('fixture-password');await page.locator('#loginSubmit').click();
  const dialog=page.locator('#tmtAdminMfa');await dialog.waitFor({state:'visible',timeout:15000});assert.equal(await page.evaluate(()=>TMTI18n.lang),'fr');
  if(!existing)assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
  assert(!(await page.locator('#app').isVisible()));
  if(mode==='cancel'){await dialog.getByRole('button',{name:'Annuler',exact:true}).click();await dialog.waitFor({state:'detached'});assert.equal(enrollments,0);assert.equal(attempts,0);assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);}
  else{
   if(mode!=='challenge'){await dialog.getByRole('button',{name:'Configurer',exact:true}).click();await dialog.locator('img').waitFor({state:'visible'});assert.equal(enrollments,1);assert((await dialog.textContent()).includes('ABCDEFGHIJKLMNOP'));}
   const code=dialog.locator('#tmtMfaCode');await code.fill('000000');await dialog.getByRole('button',{name:'Vérifier',exact:true}).click();
   await dialog.getByRole('status').filter({hasText:/Échec/}).waitFor();assert.equal(attempts,1);
   await code.fill('123456');await dialog.getByRole('button',{name:'Vérifier',exact:true}).click();await dialog.waitFor({state:'detached'});
   await page.locator('#app').waitFor({state:'visible',timeout:20000});
   const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(stored.access_token,jwt('aal2'));assert.equal(attempts,2);assert(!(JSON.stringify(stored).includes('ABCDEFGHIJKLMNOP')));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);console.log('PASS R74 MFA browser',mode,width);
 }finally{await ctx.close();}
}
(async()=>{const browser=await chromium.launch({headless:true});try{for(const [mode,width] of [['enroll',390],['challenge',1440],['cancel',320],['resume',1440]])await scenario(browser,mode,width);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
