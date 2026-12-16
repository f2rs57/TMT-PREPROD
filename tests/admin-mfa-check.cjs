/* R74 browser MFA acceptance. All services are fictional and intercepted. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),HOME='https://f2rs57.github.io/TMT-Preproduction/',API='https://testabc.supabase.co',key='tmt-preprod:testabc:v1:session';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),account=id(1),factor=id(2),challenge=id(3),expires=Math.floor(Date.now()/1000)+3600;
const jwt=aal=>[{alg:'HS256',typ:'JWT'},{sub:account,iss:API+'/auth/v1',exp:expires,role:'authenticated',aal,is_anonymous:false}].map(x=>Buffer.from(JSON.stringify(x)).toString('base64url')).join('.')+'.fixture';
const f={id:factor,status:'verified',factor_type:'totp',friendly_name:'Synthetic authenticator'},user=factors=>({id:account,is_anonymous:false,factors});
const session=aal=>({access_token:jwt(aal),refresh_token:'fixture-refresh-'+aal,expires_at:expires,user:user(aal==='aal2'?[f]:[])});
async function scenario(browser,mode,width){
 let verified=mode==='challenge',pending=mode==='replace',attempts=0,enrollments=0,deleted=0,passwordPosts=0,unexpected=[],errors=[];
 const existing=mode==='resume';
 const ctx=await browser.newContext({viewport:{width,height:800},serviceWorkers:'allow',locale:'fr-FR',reducedMotion:'reduce',...(existing?{storageState:{cookies:[],origins:[{origin:new URL(HOME).origin,localStorage:[{name:key,value:JSON.stringify(session('aal1'))},{name:'r74-fixture-sentinel',value:'preserve'}]}]}}:{})});
 await ctx.addInitScript(()=>{if(window===window.top){localStorage.setItem('tmt-preprod:testabc:v1:ui-language','fr');Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{if(v!=='ABCDEFGHIJKLMNOP')throw Error('Unexpected fixture');window.fixtureCopied=true;}}});const d=Object.getOwnPropertyDescriptor(Navigator.prototype,'serviceWorker');if(d?.configurable)delete Navigator.prototype.serviceWorker;}});
 await ctx.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url()),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS'},json=(v,status=200)=>route.fulfill({json:v,status,headers});
  if(u.href==='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit')return route.fulfill({contentType:'application/javascript',body:"window.fixtureCaptchaRenders=0;window.turnstile={ready:f=>f(),render:(host,opts)=>{const n=++window.fixtureCaptchaRenders,id='fixture-widget-'+n,wrapper=document.createElement('div'),frame=document.createElement('iframe');wrapper.id=id;wrapper.dataset.fixtureSize=opts.size;wrapper.style.width=opts.size==='compact'?'150px':'100%';wrapper.style.minWidth=opts.size==='compact'?'150px':'300px';frame.style.cssText='display:block;width:100%;height:'+(opts.size==='compact'?140:65)+'px;border:0';frame.title='Synthetic CAPTCHA';frame.srcdoc='<body style=margin:0;background:#eee>Test CAPTCHA</body>';wrapper.append(frame);host.append(wrapper);queueMicrotask(()=>{if("+String(mode==='enroll')+"&&n===1)opts['error-callback']('200500');else {window.fixtureCaptchaReady=true;window.fixtureCaptchaComplete=()=>opts.callback('fixture-captcha')}});return id},remove:id=>document.getElementById(id)?.remove()};"});
  if(u.origin===API){
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
   const p=u.pathname;
   if(p==='/auth/v1/token'){passwordPosts++;assert.equal(req.postDataJSON().gotrue_meta_security.captcha_token,'fixture-captcha');return json(session('aal1'));}
   if(p==='/auth/v1/user')return json(user(verified?[f]:pending?[{id:id(4),status:'unverified',factor_type:'totp',friendly_name:'TMT PREPROD fixture'}]:[]));
   if(p==='/auth/v1/factors/'+id(4)&&req.method()==='DELETE'){assert(pending);pending=false;deleted++;return json({id:id(4)});}
   if(p==='/auth/v1/factors'){enrollments++;assert.equal(req.postDataJSON().factor_type,'totp');return json({id:factor,totp:{secret:'ABCDEFGHIJKLMNOP',qr_code:mode==='replace'?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>'):'<?xml version="1.0"?>\n<!-- provider SVG -->\n<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>'}});}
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
  const captcha=page.locator('#tmtAuthCaptcha');await captcha.waitFor({state:'visible'});await page.waitForFunction(()=>window.fixtureCaptchaReady===true);
  await page.waitForFunction(()=>{const d=document.querySelector('#tmtAuthCaptcha'),r=d?.getBoundingClientRect();return r&&Math.abs((r.top+r.bottom)/2-innerHeight/2)<=1;});
  const cg=await captcha.evaluate(d=>{const r=s=>d.querySelector(s).getBoundingClientRect(),box=d.getBoundingClientRect(),h=r('h2'),p=r('.captcha-status'),w=r('.captcha-widget iframe'),a=r('.captcha-actions'),link=r('.captcha-privacy'),button=r('button');return {size:d.querySelector('[data-fixture-size]').dataset.fixtureSize,widgetWidth:w.width,widgetHeight:w.height,centerX:Math.abs((box.left+box.right)/2-innerWidth/2),centerY:Math.abs((box.top+box.bottom)/2-innerHeight/2),widgetCenter:Math.abs((w.left+w.right)/2-(box.left+box.right)/2),textAlign:Math.abs(h.left-p.left),footerAlign:Math.abs((link.top+link.bottom)/2-(button.top+button.bottom)/2),buttonHeight:button.height,footerGap:a.top-w.bottom,overflow:d.scrollWidth-d.clientWidth,inViewport:box.left>=-.5&&box.right<=innerWidth+.5&&box.top>=-.5&&box.bottom<=innerHeight+.5};});
  assert(cg.centerX<=1&&cg.centerY<=1&&cg.widgetCenter<=1&&cg.textAlign<=1&&cg.footerAlign<=1&&Math.abs(cg.buttonHeight-44)<=.5&&cg.footerGap>=12&&cg.overflow<=1&&cg.inViewport,JSON.stringify(cg));assert.equal(cg.size,width===320?'compact':'flexible');assert.equal(cg.widgetHeight,width===320?140:65);assert(cg.widgetWidth>=(width===320?150:300),JSON.stringify(cg));assert.equal(passwordPosts,0);console.log('PASS R78 CAPTCHA geometry',mode,width,JSON.stringify(cg));
  await page.evaluate(()=>window.fixtureCaptchaComplete());await captcha.waitFor({state:'detached'});
  const dialog=page.locator('#tmtAdminMfa');await dialog.waitFor({state:'visible',timeout:15000});assert.equal(await page.evaluate(()=>TMTI18n.lang),'fr');assert.equal(passwordPosts,1);assert.equal(await page.evaluate(()=>window.fixtureCaptchaRenders),mode==='enroll'?2:1);
  if(!existing)assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
  assert(!(await page.locator('#app').isVisible()));
  if(mode==='cancel'){await dialog.getByRole('button',{name:'Annuler',exact:true}).click();await dialog.waitFor({state:'detached'});assert.equal(enrollments,0);assert.equal(attempts,0);assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);}
  else{
   if(mode!=='challenge'){await dialog.getByRole('button',{name:mode==='replace'?'Remplacer la configuration inachevée':'Configurer',exact:true}).click();await dialog.locator('img').waitFor({state:'visible'});await page.waitForFunction(()=>{const img=document.querySelector('#tmtAdminMfa img');return img?.complete&&img.naturalWidth>0;});assert.equal(enrollments,1);assert.equal(deleted,mode==='replace'?1:0);assert(!(await dialog.textContent()).includes('ABCDEFGHIJKLMNOP'));await dialog.getByRole('button',{name:'Copier la clé',exact:true}).click();await page.waitForFunction(()=>window.fixtureCopied===true);assert(!(await dialog.textContent()).includes('ABCDEFGHIJKLMNOP'));await dialog.getByRole('button',{name:'Afficher la clé manuelle'}).click();assert((await dialog.locator('#tmtMfaManualKey').textContent()).includes('ABCDEFGHIJKLMNOP'));await dialog.getByRole('button',{name:'Masquer la clé'}).click();assert.equal(await dialog.locator('#tmtMfaManualKey').textContent(),'');}
   const geometry=await dialog.evaluate(d=>{const r=s=>d.querySelector(s).getBoundingClientRect();const a=r('#tmtMfaCode'),b=r('button[type=submit]'),label=r('label[for=tmtMfaCode]'),foot=r('.mfa-actions'),box=d.getBoundingClientRect();return {field:a.height,button:b.height,topDelta:Math.abs(a.top-b.top),gap:b.left-a.right,labelGap:a.top-label.bottom,footGap:foot.top-a.bottom,overflow:d.scrollWidth-d.clientWidth,rect:{left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height},viewport:{width:innerWidth,height:innerHeight,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth},centerDelta:Math.abs((box.left+box.right)/2-innerWidth/2),inViewport:box.left>=-.5&&box.right<=innerWidth+.5&&box.top>=-.5&&box.bottom<=innerHeight+.5};});
   assert(Math.abs(geometry.field-44)<=.5&&Math.abs(geometry.button-44)<=.5&&geometry.topDelta<=.5,JSON.stringify(geometry));assert(Math.abs(geometry.gap-(width<=360?8:10))<=.5&&geometry.labelGap>=5&&geometry.footGap>=12&&geometry.overflow<=1&&geometry.inViewport&&geometry.centerDelta<=1,JSON.stringify(geometry));console.log('PASS R75 MFA geometry',mode,width,JSON.stringify(geometry));
   const code=dialog.locator('#tmtMfaCode');await code.fill('000000');await dialog.getByRole('button',{name:'Vérifier',exact:true}).click();
   await dialog.getByRole('status').filter({hasText:/Échec/}).waitFor();assert.equal(attempts,1);
   await code.fill('123456');await dialog.getByRole('button',{name:'Vérifier',exact:true}).click();await dialog.waitFor({state:'detached'});
   await page.locator('#app').waitFor({state:'visible',timeout:20000});
   const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(stored.access_token,jwt('aal2'));assert.equal(attempts,2);assert(!(JSON.stringify(stored).includes('ABCDEFGHIJKLMNOP')));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);console.log('PASS R74 MFA browser',mode,width);
 }finally{await ctx.close();}
}
(async()=>{const browser=await chromium.launch({headless:true});try{for(const [mode,width] of [['enroll',390],['challenge',1440],['cancel',320],['resume',1440],['replace',320]])await scenario(browser,mode,width);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
