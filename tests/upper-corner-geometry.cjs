const assert=require('node:assert/strict');

async function upperCornerGeometry(page,label){
 const result=await page.evaluate(()=>{
  const rect=element=>{
   const {left,top,right,bottom,width,height}=element.getBoundingClientRect();
   return {left,top,right,bottom,width,height};
  };
  const corners=[...document.querySelectorAll('#tmtViewportCorners > :is(.tl,.tr)')].map(rect);
  const items=[...document.querySelectorAll('main > header :is(.tmt-brand-logo,#tmtLangToggle,#accountToggle,#tmtPublicAdminAccess,#profileEmblem)')]
   .filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility==='visible').map(el=>({name:el.id||'logo',...rect(el)}));
  return {width:innerWidth,corners,items};
 });
 assert.equal(result.corners.length,2);
 assert(result.items.some(item=>item.name==='logo'));
 const minimum=(a,b)=>Math.max(a.left-b.right,b.left-a.right,a.top-b.bottom,b.top-a.bottom);
 const clearance=Math.min(...result.corners.flatMap(corner=>result.items.map(item=>minimum(corner,item))));
 const inset=Math.min(result.corners[0].left,result.width-result.corners[1].right,...result.corners.map(corner=>corner.top));
 console.log('UPPER CORNERS',label,JSON.stringify({...result,clearance,inset}));
 assert(clearance>=3,'top ornament overlaps or approaches a header icon: '+label+' '+JSON.stringify(result));
 assert(inset>=8,'top ornament too close to the window edge: '+label+' '+JSON.stringify(result));
 return result;
}
module.exports={upperCornerGeometry};
