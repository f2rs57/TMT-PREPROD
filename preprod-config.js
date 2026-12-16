/* PREPROD only. Fill in a separate test project, never the PROD credentials. */
(()=>{'use strict';const config={base:'https://extzlmrdendohfsyutbl.supabase.co',key:'sb_publishable_cgRuRxriydNrZa9khnik1A_Y5fxC2he',origin:'https://f2rs57.github.io'};
const valid=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config.base)&&!config.base.includes('yvgkebxvexsudifoaeqq')&&(/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.key)||(()=>{try{return JSON.parse(atob(config.key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon';}catch{return false;}})())&&(/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/.test(config.origin)||/^http:\/\/(localhost|127\.0\.0\.1)(?::[0-9]+)?$/.test(config.origin))&&config.origin!=='https://t9a.tmt-pairing.com';
const ref=valid?new URL(config.base).hostname.split('.')[0]:'unconfigured';
const pathOK=pathname=>config.origin==='https://f2rs57.github.io'?pathname.startsWith('/TMT-Preproduction/'):true;
self.TMTPreprod=Object.freeze({...config,valid,pathOK,prefix:'tmt-preprod:'+ref+':v1:'});})();
