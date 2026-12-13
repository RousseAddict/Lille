import {SLATE,TILE,FLANDRE,ZINC,BOULEVARD,ESQUERMES,LIMESTONE,CURTAIN} from './geometry.js'
import {print,dormer,curtain} from './downtown.js'
const white=0xefe3c9,iron=0x34383c
const tints=[0xfffaef,0xf6e4d3,0xefe0cc,0xffeeee,0xf7f1e4,0xfffdfb]
const fabrics=[0x853125,0x35463c,0x362f29,0x555259,0x844335]

// Keep the continuous masonry, storeys and roof visible at every distance.
// The last index range in a block adds close-up details without a second draw call.
export function southernFront(f,id,h,top,depth,shops,onAxis,details) {
  const w=f.w,n=Math.max(1,Math.round(w/2.81)),dx=w/n,
    style=(id*7+Math.floor(id/113))%6,col=tints[style],trim=style===2?0xb8ac93:white
  const modern=h>19.5||w>31|| (h>=14&&top-h<1.4&&id%3!==0)
  const levels=Math.max(1,Math.round(h/(modern?3.29:3.5))),dy=h/levels
  const shop=(shops || onAxis && id%3===0) && h>6.4
  if(modern) {
    const bays=Math.max(1,Math.round(w/2.24))
    f.face(0,.082,.03,w,h,0xbcc1c1,CURTAIN,0,0,bays,levels)
    for(let j=0;j<levels;j++){
      f.box(0,.105,j*dy,w,.42,.615,id%2?0xc4b5a1:0xb1876d)
    }
    for(let i=0;i<=bays;i++)f.box((i/bays-.5)*w,.141,.09,.171,.321,h,trim)
    details.push(()=>{
      if(!onAxis||w<8)return
      for(let i=1;i<levels;i++)for(let x=-w/2+2.89;x<w/2-1.46;x+=8.31) {
        f.box(x,.569,i*dy,3.63,1.13,.189,white)
        f.face(x,1.145,i*dy+.191,3.53,.816,0x718a94,CURTAIN,0,0,3,1)
        f.box(x,1.146,i*dy+1,3.68,.084,.08,iron)
      }
    })
  } else {
    for(let k=0;k<levels;k++){
      const y=k*dy
      for(let i=0;i<n;i++){
        const x=(i+.5-n/2)*dx,idx=i%4
        if(!k && shop) {
          const u=631+idx*155
          print(f,ESQUERMES,[u,1025,u+155,1250],y,dy,x,dx,.148,col)
        } else if(style===0||style===4){
          const u=3+idx*155,v=k===0?1003:k===levels-1?631:805
          print(f,FLANDRE,[u,v,u+155,k===0?1250:v+174],y,dy,x,dx,.148,col)
        }else if(style===3||style===5){
          const u=4+idx*155,v=k===0?394:k===levels-1?3:194
          print(f,ESQUERMES,[u,v,u+155,k===0?625:v+191],y,dy,x,dx,.148,col)
        }else{
          const u=13+idx*152,v=k===0?454:k===levels-1?4:229
          print(f,BOULEVARD,[u,v,u+151,k===0?625:v+222],y,dy,x,dx,.148,col)
        }
      }
      if(k)f.box(0,.158,y-.11,w,.269,.124,trim)
    }
    f.face(0,.172,.093,w,.26,0x96897e)
  }
  f.box(0,.163,h-.28,w+.042,.537,.281,trim)
  const pitch=!modern&&depth>2.1&&w>3.15,rise=Math.min(Math.max(2.72,top-h),5.89),
    d=Math.min(10,depth),clay=id%4===0
  if(pitch) {
    f.box(0,-d/2+.15,h,w+.036,d+.36,rise,clay?0xd79e85:0xa7abb3,clay?TILE:SLATE,w-.19,.16)
    f.box(0,-d/2+.15,h+rise-.072,w,.221,.154,iron)
  }else if(modern) f.slab(0,-1.47,h+.02,w,3.08,0xb3b6b7,ZINC)
  if(modern)return
  details.push(()=>{
    for(let k=1;k<levels;k++){
      for(let j=0;j<n;j++){
        const x=dx*(j+.5-n/2)
        f.box(x,.211,k*dy+.272,dx*.738,.391,.129,trim)
        if(onAxis||style===4) f.box(x,.174,(k+.852)*dy,.201,.23,.292,trim,0,.364,.234)
      }
    }
    if(shop&&w>4.1)curtain(f,0,dy-.25,w-.24,.832,fabrics[id%5])
    if(w>4&&id%2)f.box(w/2-.171,.255,.17,.084,.118,h-.241,iron)
    if(pitch&&w>4.3){
      if(id%3!==0) {
        const c=Math.max(1,Math.round(w/5))
        for(let j=0;j<c;j++)dormer(f,(j+.5-c/2)*w/c,h+.08,1.26,!clay&&id%3===1)
      }
      if(id%2||onAxis)f.box(w*.342,-d*.434,h+rise-1.16,.764,1.01,2.29,0x95543b,LIMESTONE)
    }
  })
}
