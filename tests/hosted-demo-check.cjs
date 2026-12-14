/* Hosted demo browser acceptance: real frontend, synthetic REST and auth only.
 * No requests to PREPROD or PROD. Exercises guide 3–8 and offline queue replay. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),HOME='https://f2rs57.github.io/TMT-PREPROD/',API='https://testabc.supabase.co';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),token='a'.repeat(64),account=id(1),t=id(2),own=id(3),away=id(4),m=id(5);
const player=(side,i)=>({id:id((side===own?10:20)+i),team_id:side,name:(side===own?'A':'B')+i,nickname:(side===own?'A':'B')+i,faction:'Dread Elves',army_list:'4000 - Synthetic test army',army_points:4000,display_order:i});
const ours=Array.from({length:6},(_,i)=>player(own,i)),theirs=Array.from({length:6},(_,i)=>player(away,i));
const row=(p,q,estimate='10',source='player',explosive=false)=>({matchup_id:m,own_team_id:own,opponent_team_id:away,player_id:p.id,opponent_player_id:q.id,estimate,source,explosive,updated_at:'2026-12-13T10:00:00.000Z'});
const estimates=ours.flatMap((p,i)=>theirs.filter((_q,j)=>!(j===0&&(i===0||i===1))).map(q=>row(p,q)));
const tables={t9a_tournaments:[{id:t,name:'Synthetic demo',round_count:1,demo_number:1,tmt_dynamic_demo:true,created_at:'2026-12-13T10:00:00Z'}],t9a_teams:[{id:own,tournament_id:t,name:'Alpha',pairing_enabled:true},{id:away,tournament_id:t,name:'Beta',pairing_enabled:false}],t9a_members:[{id:id(6),team_id:own,user_id:account,player_id:ours[0].id,role:'captain'}],t9a_players:[...ours,...theirs],t9a_rounds:[{tournament_id:t,round_number:1,deployment:'Frontline Clash',primary_objective:'Secure Targets'}],t9a_matchups:[{id:m,tournament_id:t,round_number:1,own_team_id:own,opponent_team_id:away}],t9a_estimates:estimates,'rpc/t9a_list_captains':[{team_id:own,player_id:ours[0].id}],t9a_team_round_scenarios:[]};
(async()=>{
 const browser=await chromium.launch({headless:true}),ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'en-GB',serviceWorkers:'allow',reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{if(window===window.top){const d=Object.getOwnPropertyDescriptor(Navigator.prototype,'serviceWorker');if(d?.configurable)delete Navigator.prototype.serviceWorker;}});
 let offline=false,signups=0;const writes=[],unexpected=[],errors=[];
 await ctx.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url()),method=req.method(),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS,PATCH'};
  const json=(value,status=200)=>route.fulfill({json:value,status,headers});
  if(u.origin===API){
   if(offline)return route.abort('internetdisconnected');
   if(method==='OPTIONS')return route.fulfill({status:204,headers});
   if(u.pathname==='/auth/v1/signup'){signups++;return json({access_token:'synthetic-access',refresh_token:'synthetic-refresh',expires_in:3600,user:{id:account,is_anonymous:true}});}
   if(u.pathname==='/auth/v1/user')return json({id:account,is_anonymous:true});
   const endpoint=u.pathname.replace(/^\/rest\/v1\//,'');
   if(endpoint==='rpc/tmt_open_count_v162')return json(null);
   if(endpoint==='rpc/t9a_is_admin')return json(false);
   if(endpoint==='rpc/tmt_demo_open_v14'){assert.equal(req.postDataJSON().p_token,token);return json({tournament_id:t,team_id:own,away_id:away});}
   if(endpoint==='rpc/tmt_demo_catalog_v171')return json([{name:'Synthetic demo',team_size:6,token}]);
   if(endpoint==='rpc/tmt_player_estimate_v16'||endpoint==='rpc/tmt_captain_estimate_v16'){
    const b=req.postDataJSON(),p=ours.find(p=>p.id===b.p_player),q=theirs.find(q=>q.id===b.p_opponent),source=endpoint.includes('captain')?'captain':'player';
    assert(p&&q);assert.equal(b.p_matchup,m);assert.equal(source,p.id===ours[0].id?'player':'captain');
    const i=estimates.findIndex(e=>e.player_id===p.id&&e.opponent_player_id===q.id);
    assert.equal(b.p_expected,estimates[i]?.updated_at??null,'optimistic version mismatch');
    const result={...row(p,q,b.p_estimate,source,b.p_explosive),updated_at:new Date(Date.now()+writes.length).toISOString()};
    if(i===-1)estimates.push(result);else estimates[i]=result;writes.push(result);
    return json(result);
   }
   if(method==='GET'&&Object.hasOwn(tables,endpoint)){
    let result=tables[endpoint];for(const [k,v] of u.searchParams)if(v.startsWith('eq.'))result=result.filter(r=>String(r[k])===v.slice(3));return json(result);
   }
   unexpected.push(method+' '+endpoint);return json({message:'Not allowed in test'},403);
  }
  if(u.origin===new URL(HOME).origin&&u.pathname.startsWith(new URL(HOME).pathname)){
   const rel=decodeURIComponent(u.pathname.slice(new URL(HOME).pathname.length))||'index.html',file=path.resolve(ROOT,rel);
   if(!file.startsWith(ROOT+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){unexpected.push(rel);return route.fulfill({status:404,body:'Missing fixture'});}
   if(rel==='preprod-config.js'){const content=fs.readFileSync(file,'utf8').replace(/base:'[^']*',key:'[^']*',origin:'[^']*'/,"base:'"+API+"',key:'sb_publishable_fake',origin:'https://f2rs57.github.io'");return route.fulfill({body:content,contentType:'application/javascript',headers});}
   return route.fulfill({path:file,headers});
  }
  unexpected.push(u.origin+u.pathname);return route.abort();
 });
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 const step=async n=>{await page.waitForFunction(n=>{const e=document.querySelector('.a28-kicker');return e&&new RegExp('(?:^|\\\\D)'+n+'\\\\s*/\\\\s*19').test(e.textContent);},n,{timeout:15000});};
 const next=()=>page.locator('.a28-foot button.primary').click();
 const cell=(p,q)=>page.locator('.foe[data-tmt-estimate-player="'+p.id+'"][data-tmt-estimate-opponent="'+q.id+'"]');
 const score=v=>page.locator('#scores button').filter({hasText:new RegExp('^'+v+'$')}).click();
 const waitWrites=async n=>{for(let i=0;i<100&&writes.length<n;i++)await page.waitForTimeout(100);assert.equal(writes.length,n);};
 try{
  await page.goto(HOME+'#sandbox='+token,{waitUntil:'domcontentloaded'});
  await page.locator('#app').waitFor({state:'visible',timeout:20000});
  await step(3);assert.equal(signups,1);
  await next();await step(4);
  await cell(ours[0],theirs[0]).click();await page.locator('#estimateDialog[open]').waitFor();await next();await step(5);
  offline=true;await ctx.setOffline(true);
  await score('14-16');await step(6);assert.equal(writes.length,0,'offline estimate reached backend');
  // The pending value must survive navigation/reconnect through the actual queue.
  await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.includes(':queue:')&&localStorage.getItem(k)?.includes('14-16')));
  offline=false;await ctx.setOffline(false);await waitWrites(1);
  assert.equal(writes[0].estimate,'14-16');assert.equal(writes[0].source,'player');
  await page.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.includes(':queue:')).every(k=>Object.keys(JSON.parse(localStorage.getItem(k)||'{}')).length===0));
  const toggle=page.locator('#captainSupplement .supplement-toggle');
  if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
  const head=page.locator('[data-supplement-anchor="player:'+ours[1].id+'"]');
  if(await head.getAttribute('aria-expanded')!=='true')await head.click();
  await cell(ours[1],theirs[0]).click();await score('11-13');await step(7);await waitWrites(2);
  assert.equal(writes[1].source,'captain');assert.equal(writes[1].estimate,'11-13');
  if(await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
  if(await head.getAttribute('aria-expanded')!=='true')await head.click();
  await cell(ours[1],theirs[1]).click();await page.locator('#a14Risk').check();await score('10');await step(8);await waitWrites(3);
  assert.equal(writes[2].explosive,true);
  await page.locator('#matrix').waitFor({state:'visible'});assert.equal(await page.locator('#matrix tbody tr').count(),6);
  assert.deepEqual(errors,[],'browser errors');assert.deepEqual(unexpected,[],'unexpected requests');
  console.log('PASS hosted demo steps 3–8: personal offline estimate, acknowledged replay, delegated estimate, explosive flag and matrix (synthetic REST)');
 }catch(e){console.error({error:String(e),errors,unexpected,writes,signups,url:page.url(),notice:await page.locator('#notice').textContent().catch(()=>null),demoUnavailable:await page.locator('#demoUnavailableText').textContent().catch(()=>null),step:await page.locator('.a28-kicker').textContent().catch(()=>null)});await page.screenshot({path:'browser-failure-demo.png',fullPage:true}).catch(()=>{});throw e;}finally{await ctx.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
