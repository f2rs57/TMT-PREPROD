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
 console.log('UPPER CORNERS',label,JSON.stringify(result));
 return result;
}
module.exports={upperCornerGeometry};
