/* Pure placement logic, shared by live UI and unit tests. */
(function(root){'use strict';
function place(r,W,H,tw,th){
 const m=10,g=13, min=12,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 if(tw>W-2*m||th>H-2*m)return null;
 const calc=(r,side,x,y)=>{const cx=(r.l+r.right)/2,cy=(r.top+r.bottom)/2,vert=side==='top'||side==='bottom';x=clamp(x,m,W-tw-m);y=clamp(y,m,H-th-m);const lo=vert?Math.max(14,r.l-x):Math.max(14,r.top-y),hi=vert?Math.min(tw-14,r.right-x):Math.min(th-14,r.bottom-y);if(lo>hi)return null;
 if(side==='top'&&y<r.bottom+g-0.1||side==='bottom'&&y+th>r.top-g+0.1||side==='left'&&x<r.right+g-0.1||side==='right'&&x+tw>r.l-g+0.1)return null;
 return {rect:{...r,w:r.right-r.l,h:r.bottom-r.top},side,x,y,arrow:clamp(vert?cx-x:cy-y,lo,hi)};};
 const cx=(r.l+r.right)/2,cy=(r.top+r.bottom)/2;
 const preferred=[['top',cx-tw/2,r.bottom+g],['bottom',cx-tw/2,r.top-th-g],['left',r.right+g,cy-th/2],['right',r.l-tw-g,cy-th/2]];
 for(const [side,x,y] of preferred){const c=calc(r,side,x,y);if(c)return c;}
 // If the target fills most of the viewport, retain the largest visible portion
 // adjacent to the bubble. Never draw an arrow toward an unrelated area.
 const cuts=[['top',{...r,bottom:Math.min(r.bottom,H-m-th-g)},cx-tw/2,H-m-th],['bottom',{...r,top:Math.max(r.top,m+th+g)},cx-tw/2,m],['left',{...r,right:Math.min(r.right,W-m-tw-g)},W-m-tw,cy-th/2],['right',{...r,l:Math.max(r.l,m+tw+g)},m,cy-th/2]];
 const valid=cuts.filter(([,a])=>a.right-a.l>=min&&a.bottom-a.top>=min).map(([side,a,x,y])=>calc(a,side,x,y)).filter(Boolean).sort((a,b)=>b.rect.w*b.rect.h-a.rect.w*a.rect.h);return valid[0]||null;
}
const api={place};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TMTSpotlight=api;
})(globalThis);
