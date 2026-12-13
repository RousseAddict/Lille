import {Frame,beam,rng,ROAD,FLAGS,SETTS,BRICK,SLATE,LIMESTONE,SOIL} from './geometry.js'
import {parkStreets,parkCorridors} from './parkStreets.js'
import {neighbourhood} from './southernStreets.js'
import {south} from './routes.js'
import {graph,corners,paint} from './crossings.js'
import {path,tile} from './paving.js'
import {lamp,travellers} from './street.js'
import {carriage,balcony,dormer,street} from './downtown.js'
import {tree,bench} from './promenades.js'
import {parked,marker} from './streetsWest.js'
import {archHead,sash,segmentalCornice} from './stonework.js'
import {fascia} from './signs.js'

const stone=0xd6c8af,cream=0xebe1cd,lead=0x42454a,iron=0x353738,brick=0x98553c,
  sides=[-1,1],paintColor=0xe3ddce,soil=0x79634a

export function parkQuarter(b){
  const links = neighbourhood.filter(s=>!s.existing)
  const victor={name:'victor',points:south.victor.slice(-2),radii:[6.961,16.21,ROAD]}
  const {nodes,edges}=graph([...parkStreets,...links,victor]), random=rng(701)
  // Fill the two pedestrian islands at the south gate.
  tile(new Frame(b,333,1422),0,0,.109,62,45,0xb6aea3,FLAGS)
  tile(new Frame(b,305,1428),0,0,.108,44,37,0xb6aea3,FLAGS)
  for(const {points,radii:[r,w],name} of parkStreets){
    const s=path(b,points),axis=name.startsWith('lebas')
    // On the park side the paving ends at the red railings.
    s.band(name==='lebasWest'?-7.41:-w,name==='lebasEast'?7.72:w,.123,0xb6aea3,FLAGS)
    s.band(-r,r,.248,0x5e5c59,ROAD)
    if(axis){
      for(const z of [1049,1098,1147,1196,1245,1294,1343]){
        if(z===1098&&name==='lebasEast'||z===1294&&name==='lebasEast')continue
        const x=391+.022*(z-1190)+(name==='lebasEast'?42.31:-41.71)
        paint(b,{origin:{x,z},r,angle:1.55},0,.281)
      }
    }
  }
  const colors=[0xbebdb6,0x39475a,0x752c29,0x303235,0xc8c7c3,0x485a5e]
  for(const [a,c] of edges){
    const {r,d,w,name,origin,angle}=a
    if(!(name in parkCorridors))continue
    const f=new Frame(b,origin.x,origin.z,angle)
    const start=Math.min(a.cut,d/2),stop=d-Math.min(c.cut,d/2)
    const length=stop-start,xm=(start+stop)/2
    const axis=name.startsWith('lebas')
    if(length<.28)continue
    for(const s of sides) {
      const parkSide=axis&&(name==='lebasWest'?s<0:s>0)
      const curb=s*r
      tile(f,xm,curb+s*.112,.257,length,.232,stone,FLAGS)
      tile(f,xm,curb-s*.17,.258,length,.304,0x79746d,SETTS)
      for(let x=start+6;x<stop-1;x+=20.21){
        f.box(x,curb-s*.26,.259,.688,.369,.02,iron)
        for(let i=-2;i<=2;i++)tile(f,x+.111*i,curb-s*.26,.284,.051,.354,0x999385)
      }
      if(parkSide||length<14)continue
      for(let x=start+7.46;x<stop-4;x+=25.16) {
        lamp(f,x,s*(r+1.09),.144,6.71)
        if(w>7.92&&x+6<stop){
          tile(f,x+3,s*(r+1.69),.134,1.92,1.92,soil,SOIL)
          tree(f,x+3,s*(r+1.69),6.63+random()*4.26,random)
        }
      }
      if(w>5.5&&length>22){
        travellers(f.shift(xm,s*(r+2.41)),Math.floor(length/11),length-15,.677,Math.round(xm*361),.134,false)
      }
      if((axis||w>=9||name==='guerin')&&length>23){
        for(let x=start+9.68;x<stop-6.84;x+=6.38){
          if(random()<.47)continue
          const k=axis?x+r*0.41:x
          const g=f.shift(k,s*(r+1.32),s===1?0:Math.PI)
          parked(g,colors[Math.floor(random()*colors.length)],.151)
        }
      }
    }
    if(!axis && length>14)for(const arm of [a,c]){
      if(arm.origin.arms.length>2)paint(b,arm,arm.cut+2.28,.278)
    }
    if(r>=3.09){
      for(let x=start+5.7;x<stop-5;x+=6.32)tile(f,x,0,.271,2.3,.112,paintColor,FLAGS)
      if(length>36&&random()<.57)carriage(f.shift(xm,1.58),colors[Math.floor(random()*6)],.249)
    }
    if(length>34&&['arras','douai','strasbourg','alsace','belfort','gosselet','malus','jeanBart','maubeuge','cambrai','bichat','lebasWest','lebasEast','bruxelles'].includes(name)){
      marker(f,axis?'lebasBlvd':name,stop-4,name==='lebasEast'? -r-.68:r+.68)
    }
  }
  for(const node of nodes.values()){
    const {arms,x,z}=node
    if(arms.length<2||!arms.some(a=>a.name in parkCorridors))continue
    const g=new Frame(b,x,z),r=Math.max(...arms.map(a=>a.r))
    g.round(0,0,.189,r,.062,0x605d59,r,21,ROAD)
    for(const arm of arms)if(!(arm.name in parkCorridors)){
      const reach=Math.min(arm.d,Math.max(...arms.map(a=>a.w))+1)
      const approach=new Frame(b,x,z,arm.angle)
      tile(approach,reach/2,0,.254,reach,2*arm.r,0x605d59,arm.mat)
      if(arm.mat===ROAD&&arm.d>18&&arm.cut+4<reach)paint(b,arm,arm.cut+2.1,.278)
    }
    corners(b,node,.263)
  }
  const entry=street(b,[214.5,1213.1],[267.8,1211.7])
  museumDoor(entry)
  for(const s of sides){
    bench(entry.shift(s*7,3.09))
    for(let i=0;i<6;i++){
      const x=s*(6.76+2.13*i)
      entry.round(x,4.31,.146,.061,1.06,iron,.062,7)
    }
  }
}

function museumDoor(f) {
  f.box(0,.51,.08,8.62,1.23,15.26,brick,BRICK)
  f.box(0,1.014,.13,7.5,.669,7.16,0x8a8070,LIMESTONE)
  f.box(0,1.349,.198,3.31,.293,5.56,0x4a342c)
  for(const s of sides){
    f.box(s*2.62,1.531,.137,1.3,.833,7,stone,LIMESTONE)
    f.box(s*2.64,1.451,7.14,.977,.779,7.99,cream,LIMESTONE)
    for(const y of [.78,5.95,6.67,14.19,14.774])f.box(s*2.62,1.45,y,1.54,1.194,.257,cream)
    for(let i=0;i<3;i++){
      f.face(s*.801,1.51,.696+i*1.38,1.36,1.23,0x705346)
      f.face(s*.801,1.531,.79+i*1.38,1.13,1.01,0x513c32)
    }
  }
  for(let j=-1;j<=1;j++)sash(f,j*1.26,1.19,10.39,1.04,2.97,0x39444c,cream,2,3)
  f.box(0,1.384,6.9,7.79,1.63,.412,cream)
  f.box(0,1.312,7.32,7.51,1.35,2.07,stone,0,.067,1.35)
  for(const s of sides)beam(f,[s*4.26,7.26,1.86],[0,9.472,1.86],.365,cream,.82)
  f.box(0,1.24,14.7,9.76,1.21,.49,cream)
  for(let i=-11;i<=11;i++)f.box(i*.385,1.79,14.35,.189,.31,.358,stone)
  f.box(0,1.58,5.64,4.58,.829,.681,0x796b57)
  fascia(f,'mhn',0,2.013,5.752,4.29,.434)
  for(let i=0;i<4;i++)f.box(0,2.19+i*.31,.085,4.54,.713,.546-.125*i,stone)
}

export function parkElevation(f,id,h,top){
  const w=f.w,museum=id===34378826, monumental=museum||id===3092795||id===34378814||id===34378829
  const width=monumental?4.08:3.14
  const n=Math.max(1,Math.round(w/width)),step=w/n,base=monumental?h*.468:Math.min(4.61,h*.423)
  const floors=monumental?1:Math.max(1,Math.round((h-base)/3.47)),dy=(h-base)/floors
  const c=museum?0xb3a48e:stone, ashlar=monumental||id%5===1
  f.box(0,-.14,.06,w,.79,h-.06,ashlar&& !monumental?cream:brick,ashlar&&!monumental?LIMESTONE:BRICK)
  f.box(0,.234,.08,w,.257,monumental?1.21:.7,c,LIMESTONE)
  for(const y of [base-.44,base-.07,h-.516,h-.19])f.box(0,.333,y,w,.484,.181,y<base?c:cream)
  if(monumental)for(let y=1.36;y<base-.45;y+=.54)f.face(0,.31,y,w,.124,c)
  for(let j=0;j<n;j++) {
    const x=(j+.5-n/2)*step,door=!monumental&&j===id%n
    const span=Math.min(step*.633,door?1.51:monumental?2.34:1.76)
    const y=door?.239:monumental?1.38:.96,head=base-(monumental?1.94:1.31)
    const trim=monumental?cream:c,glass=door?0x4a3933:0x47525a
    sash(f,x,.348,y,span,head-y,glass,door?lead:trim,door?2:4,door?3:5)
    archHead(f,x,.344,head,span/2,monumental?1.07:.431,.21,c,glass,.203,monumental?13:7)
    for(const s of sides)f.box(x+s*(span/2+.116),.36,y,.221,.314,head-y,c)
    if(door) f.box(x,.476,.12,span+.394,.67,.163,stone)
    else f.box(x,.379,y-.168,span+.57,.471,.181,c)
    for(let i=0;i<floors;i++){
      const start=base+i*dy+.544,wh=dy-(monumental?1.871:1.214)
      f.face(x,.333,start-.135,span+.342,wh+.332,c)
      sash(f,x,.367,start,span,wh,[0x3f4c56,0x586267,0x444951][(i+j+id)%3],cream,monumental?4:3,monumental?7:4)
      f.box(x,.415,start-.19,span+.54,.363,.163,cream)
      f.box(x,.41,start+wh,span+.37,.372,.183,c)
      if(!monumental &&i===0&&id%3===0)balcony(f,x,start,span+.38,.874)
      if(i===floors-1)f.box(x,.47,start+wh-.129,.21,.197,.396,cream,0,.342,.232)
    }
    if(monumental) {
      f.box(x-step/2+.107,.365,base,.36,.449,h-base,stone,LIMESTONE)
      for(let k=0;k<3;k++)f.box(x-step/2+.111,.416,h-.752-k*.13,.667-.112*k,.659,.124,cream)
    }else if(id%5===2)segmentalCornice(f,x,.386,h-.898,.33,span+.523,.123,c,.28)
  }
  if(w>3.31 && (top-h>1.26||monumental)){
    const rise=Math.max(2.88,Math.min(top-h,5.84)),d=monumental?11.73:8.6
    f.box(0,-d/2+.187,h,w+.16,d+.263,rise,0xa3a6ad,SLATE,w-.37,.172)
    const count=Math.max(1,Math.round(w/5.4))
    for(let i=0;i<count;i++)dormer(f,(i+.5-count/2)*w/count,h+.118,1.39,monumental)
    if(w>6)f.box(w*.299,-d*.428,h+rise-1.38,.867,1.06,2.48,brick,BRICK)
  }
}
