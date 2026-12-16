/* R76 browser MFA backup acceptance. All services are fictional and intercepted. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),HOME='https://f2rs57.github.io/TMT-Preproduction/',API='https://testabc.supabase.co',key='tmt-preprod:testabc:v1:session';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),account=id(1),primary=id(2),backup=id(3),pendingBackup=id(4),unrelated=id(5),challenge=id(6),expires=Math.floor(Date.now()/1000)+3600;
const secret='ABCDEFGHIJKLMNOP',qr='<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>';
async function scenario(browser,mode,width){
 let factors=[{id:primary,status:'verified',factor_type:'totp',friendly_name:'TMT PREPROD fixture-primary'},{id:unrelated,status:'unverified',factor_type:'totp',friendly_name:'Other fixture'}],counter=0,issued=new Set(),verifiedCalls=[],enrollments=0,deleted=[],errors=[],unexpected=[];
 if(mode==='replace')factors.push({id:pendingBackup,status:'unverified',factor_type:'totp',friendly_name:'TMT PREPROD secours fixture-old'});
 if(mode==='existing')factors.push({id:backup,status:'verified',factor_type:'totp',friendly_name:'TMT PREPROD secours fixture-new'});
 const user=()=>({id:account,is_anonymous:false,factors:factors.map(f=>({...f}))});
 const session=aal=>{
  const token=[{alg:'HS256',typ:'JWT'},{sub:account,iss:API+'/auth/v1',exp:expires,role:'authenticated',aal,is_anonymous:false,nonce:++counter}].map(x=>Buffer.from(JSON.stringify(x)).toString('base64url')).join('.')+'.fixture';
  issued.add(token);return {access_token:token,refresh_token:'fixture-refresh-'+counter,expires_at:expires,user:user()};
 };
 const start=session('aal2'),ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:'allow',locale:'fr-FR',reducedMotion:'reduce',storageState:{cookies:[],origins:[{origin:new URL(HOME).origin,localStorage:[{name:key,value:JSON.stringify(start)}]}]}});
 await ctx.addInitScript(()=>{if(window===window.top){localStorage.setItem('tmt-preprod:testabc:v1:ui-language','fr');const d=Object.getOwnPropertyDescriptor(Navigator.prototype,'serviceWorker');if(d?.configurable)delete Navigator.prototype.serviceWorker;}});
 await ctx.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url()),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS'},json=(v,status=200)=>route.fulfill({json:v,status,headers});
  if(u.href==='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit')return route.fulfill({contentType:'application/javascript',body:"window.turnstile={ready:f=>f(),render:(host,opts)=>{queueMicrotask(()=>opts.callback('fixture-captcha'));return 'fixture-widget'},remove:()=>{}};"});
  if(u.origin===API){
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   const p=u.pathname,t=(req.headers().authorization||'').replace(/^Bearer /,''),aal=()=>JSON.parse(Buffer.from(t.split('.')[1],'base64url').toString()).aal;
   if(p==='/auth/v1/token'){assert.equal(req.postDataJSON().gotrue_meta_security.captcha_token,'fixture-captcha');return json(session('aal1'));}
   if(!issued.has(t)){unexpected.push('unknown session for '+p);return json({error_code:'42501'},403);}
   if(p==='/auth/v1/user')return json(user());
   if(p==='/auth/v1/factors'){
    assert.equal(aal(),'aal2');assert(verifiedCalls.includes(primary),'primary must be freshly verified before backup enrollment');
    const b=req.postDataJSON();assert.equal(b.factor_type,'totp');assert(b.friendly_name.startsWith('TMT PREPROD secours '));
    enrollments++;assert(!factors.some(f=>f.id===backup));factors.push({id:backup,status:'unverified',factor_type:'totp',friendly_name:b.friendly_name});
    return json({id:backup,totp:{secret,qr_code:qr}});
   }
   if(p.startsWith('/auth/v1/factors/')&&req.method()==='DELETE'){
    const fid=p.split('/').pop();assert.equal(aal(),'aal2');assert.equal(fid,pendingBackup);assert.equal(factors.find(f=>f.id===fid)?.status,'unverified');
    deleted.push(fid);factors=factors.filter(f=>f.id!==fid);return json({id:fid});
   }
   const match=p.match(/^\/auth\/v1\/factors\/([^/]+)\/(challenge|verify)$/);
   if(match){
    const [,fid,operation]=match;assert(factors.some(f=>f.id===fid));
    if(operation==='challenge')return json({id:challenge});
    const b=req.postDataJSON();assert.equal(b.challenge_id,challenge);
    if(b.code!==(fid===primary?'123456':'654321'))return json({error_code:'mfa_verification_failed',msg:'fixture error'},400);
    verifiedCalls.push(fid);factors.find(f=>f.id===fid).status='verified';return json(session('aal2'));
   }
   if(p==='/rest/v1/rpc/t9a_is_admin')return json(mode!=='nonadmin');
   if(['/rest/v1/rpc/tmt_open_count_v162','/rest/v1/rpc/tmt_support_count_v163'].includes(p))return json(true);
   if(p.startsWith('/rest/v1/')){if(aal()!=='aal2'){unexpected.push('privileged data before AAL2 '+p);return json({error_code:'42501'},403);}return json([]);}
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
  await page.locator('#app').waitFor({state:'visible',timeout:20000});
  const button=page.locator('#adminBackupMfa');
  if(mode==='nonadmin'){assert(await button.evaluate(b=>b.hidden));assert.equal(enrollments,0);return;}
  if(!(await button.isVisible()))await page.locator('#accountToggle').click();
  await button.waitFor({state:'visible'});assert(await button.isEnabled());
  const menuOverflow=await page.locator('#accountActions').evaluate(e=>{const r=e.getBoundingClientRect();return Math.max(0,e.scrollWidth-e.clientWidth,r.right-innerWidth,-r.left);});
  assert(menuOverflow<=1,'account menu overflow '+menuOverflow);
  await button.click();
  const dialog=page.locator('#tmtAdminMfa');
  if(mode==='existing'){
   await page.locator('#notice').getByText(/Deux facteurs TOTP/).waitFor();assert.equal(enrollments,0);assert.equal(verifiedCalls.length,0);assert.equal(await dialog.count(),0);return;
  }
  await dialog.getByRole('heading',{name:'Confirmer le facteur actuel'}).waitFor();assert.equal(enrollments,0);
  const code=dialog.locator('#tmtMfaCode'),submit=dialog.getByRole('button',{name:'Vérifier',exact:true});
  await code.fill('000000');await submit.click();await dialog.getByRole('status').filter({hasText:/Échec/}).waitFor();assert.equal(enrollments,0);assert.equal(verifiedCalls.length,0);
  await code.fill('123456');await submit.click();await dialog.getByRole('heading',{name:'Authentificateur de secours'}).waitFor();
  assert.equal(enrollments,0);assert.deepEqual(verifiedCalls,[primary]);
  const reauthed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.notEqual(reauthed.access_token,start.access_token);
  if(mode==='cancel'){
   await dialog.getByRole('button',{name:'Annuler',exact:true}).click();await dialog.waitFor({state:'detached'});
   assert.equal(enrollments,0);assert.deepEqual(deleted,[]);assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).access_token,key),reauthed.access_token);return;
  }
  await dialog.getByRole('button',{name:mode==='replace'?'Remplacer la configuration inachevée':'Configurer le secours',exact:true}).click();
  await dialog.locator('img').waitFor({state:'visible'});assert.equal(enrollments,1);
  assert.deepEqual(deleted,mode==='replace'?[pendingBackup]:[]);assert(factors.some(f=>f.id===primary&&f.status==='verified'));assert(factors.some(f=>f.id===unrelated&&f.status==='unverified'));
  assert(!(await dialog.textContent()).includes(secret));
  const rect=await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return {center:Math.abs((r.left+r.right)/2-innerWidth/2),overflow:e.scrollWidth-e.clientWidth,inViewport:r.left>=-.5&&r.right<=innerWidth+.5&&r.top>=-.5&&r.bottom<=innerHeight+.5};});
  assert(rect.center<=1&&rect.overflow<=1&&rect.inViewport,JSON.stringify(rect));
  if(mode==='cancel-pending'){
   await dialog.getByRole('button',{name:'Annuler',exact:true}).click();await dialog.waitFor({state:'detached'});assert(factors.some(f=>f.id===backup&&f.status==='unverified'));assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).access_token,key),reauthed.access_token);return;
  }
  await code.fill('123456');await submit.click();await dialog.getByRole('status').filter({hasText:/Échec/}).waitFor();
  await code.fill('654321');await submit.click();await dialog.waitFor({state:'detached'});await page.locator('#notice').getByText(/Facteur de secours vérifié/).waitFor();
  assert.deepEqual(verifiedCalls,[primary,backup]);assert.equal(factors.filter(f=>f.status==='verified').length,2);
  const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.notEqual(stored.access_token,reauthed.access_token);assert(!(JSON.stringify(stored).includes(secret)));
  // A new sign-in must let the administrator choose the newly verified, separate backup.
  await page.evaluate(k=>localStorage.removeItem(k),key);await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#loginForm').waitFor({state:'visible'});await page.locator('#email').fill('fixture@example.invalid');await page.locator('#password').fill('fixture-password');await page.locator('#loginSubmit').click();
  await dialog.waitFor({state:'visible'});const select=dialog.locator('#tmtMfaFactor');assert(await select.isVisible());assert.match(await select.locator('option').nth(1).textContent(),/^Secours/);
  await select.selectOption(backup);await code.fill('654321');await submit.click();await dialog.waitFor({state:'detached'});await page.locator('#app').waitFor({state:'visible'});
  assert.deepEqual(verifiedCalls,[primary,backup,backup]);assert.equal(enrollments,1);assert.equal(factors.filter(f=>f.status==='verified').length,2);
 }finally{
  await ctx.close();assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);console.log('PASS R76 MFA backup',mode,width);
 }
}
(async()=>{const browser=await chromium.launch({headless:true});try{for(const [mode,width] of [['enroll',390],['replace',320],['cancel',1440],['cancel-pending',390],['existing',320],['nonadmin',390]])await scenario(browser,mode,width);}finally{await browser.close();}})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
