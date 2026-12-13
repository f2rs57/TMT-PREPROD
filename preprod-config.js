/* PREPROD only. Fill in a separate test project, never the PROD credentials. */
(()=>{'use strict';const config={base:'',key:'',origin:'http://localhost:8765'};
const valid=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config.base)&&!config.base.includes('yvgkebxvexsudifoaeqq')&&(/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.key)||(()=>{try{return JSON.parse(atob(config.key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon';}catch{return false;}})())&&(/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/.test(config.origin)||/^http:\/\/(localhost|127\.0\.0\.1)(?::[0-9]+)?$/.test(config.origin))&&!['https://t9a.tmt-pairing.com','https://f2rs57.github.io'].includes(config.origin);
const ref=valid?new URL(config.base).hostname.split('.')[0]:'unconfigured';
self.TMTPreprod=Object.freeze({...config,valid,prefix:'tmt-preprod:'+ref+':v1:'});})();
