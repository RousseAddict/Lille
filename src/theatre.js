import {Frame,beam,FLAGS,CLAY,SETTS,ROAD,LIMESTONE,SLATE,SOIL,rng} from './geometry.js'
import {extension} from './routes.js'
import {street,balcony,rails,carriage} from './downtown.js'
import {tree,bench} from './promenades.js'
import {travellers,lamp} from './street.js'
import {plaza,path,tile} from './paving.js'
import {plaque,marker,stripes} from './streetsWest.js'
import {fascia} from './signs.js'
import {archHead,sash,segmentalCornice} from './stonework.js'

const cream=0xe3d9c2,stone=0xc6bba8,lead=0x394044,red=0x902527,glass=0x414c51,iron=0x323738,
  road=0x615e5c,walk=0xb6afa0,white=0xe2dfd2,sides=[-1,1]

// Dressed limestone corner at the fork with Rue de la Clef.
function cafe(b) {
  const ring=[[103.81,-128.6],[106.2,-122.04],[107.19,-120.64],[108.55,-120.04],[109.74,-120.28],[110.62,-121.56],[113.17,-126.58]]
  for(let i=0;i<ring.length;i++){
    const a=ring[i],c=ring[(i+1)%ring.length],f=street(b,a,c),w=f.w
    f.box(0,-.41,0,w+.025,.82,22.12,cream,LIMESTONE)
    const apex=[108.25,-125.74]
    b.tri([a[0],22,a[1]],[c[0],22,c[1]],[apex[0],25.12,apex[1]],0x969da8,SLATE)
    for(const y of [.4,3.91,6.73,7.26,20.37,21.61])f.box(0,.109,y,w+.2,.52,.214,cream)
    if(i===ring.length-1)continue
    const n=w>4?2:1,step=w/n
    f.face(0,.075,.29,w-.05,3.27,0x292f2a)
    f.box(0,.36,3.12,w+.19,1.14,.517,red)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*step
      if(w<2&&i!==2)continue
      const span=w<2?1.26:1.64
      for(let j=0;j<4;j++){
        const y=j?7.92+4.25*(j-1):4.39,h=j?2.94:1.58
        sash(f,x,.12,y,span,h,glass,lead,3,4)
        for(const s of sides)f.box(x+s*(span/2+.12),.217,y,.219,.322,h,stone)
        if(j===1||j===2)balcony(f,x,y+.04,span+.176,.57)
        archHead(f,x,.125,y+h,span/2,.543,.205,cream,glass)
        if(j===3)segmentalCornice(f,x,.26,20.19,.6,span+.91,.19,cream,.529)
      }
    }
    if(w>4)fascia(f,'clef',0,.942,3.166,w-.71,.36)
    rails(f,0,.417,6.91,w,.48,stone)
  }
}

function lantern(f,x,z){
  const g=f.shift(x,z)
  g.round(0,0,.07,.34,.58,iron,.272,10)
  g.round(0,0,.64,.211,4.82,iron,.096,12)
  for(const y of [1.24,1.49,4.25,4.76,5.33])g.round(0,0,y,.204,.125,iron,.197,12)
  for(let j=0;j<5;j++){
    const l=g.shift(0,0,j*Math.PI/2)
    const d=j===4?0:.866,y=d?4.96:5.61
    beam(l,[0,4.37,0],[d,y,0],.087,iron)
    l.round(d,0,y,.152,.589,0xf3deb3,.291,6)
    l.round(d,0,y+.59,.34,.317,iron,.061,6)
    l.round(d,0,y+.907,.069,.134,iron,.036,7)
  }
}

function forecourt(b){
  const g=new Frame(b,109.52,-28.41,.496)
  plaza(b,[[116,-16],[148,-38],[164,-23],[148,-1],[132,6]],.496,.084,walk,FLAGS)
  plaza(b,[[120,-113],[136,-122],[169,-104],[149,-90]],.496,.081,walk,FLAGS)
  plaza(b,[[149,-98],[168,-115],[183,-128],[194,-133],[168,-82]],.496,.121,walk,FLAGS)
  plaza(b,[[146,-100],[166,-118],[174,-120],[155,-95]],.496,.151,0x617246,SOIL)
  const grove=new Frame(b,157,-104,.496),random=rng(164)
  for(let x of [-4,1,6,11])tree(grove,x,-Math.abs(x)*.63,8.77+random()*2.3,random)
  for(const z of [-5,1.71])bench(grove.shift(1,z))
  // Finish the short visible return of the Chamber of Commerce.
  const wall=street(b,[96.04,-95],[95.11,-130.91])
  for(let j=-3;j<=3;j++) {
    const x=j*4.86
    for(let i=0;i<4;i++){
      const y=1.65+i*5.67
      wall.face(x,.67,y,2.67,4.27,cream)
      sash(wall,x,.705,y+.17,2.26,3.88,glass,stone,4,6)
      wall.box(x,.655,y-.21,2.97,.529,.257,cream)
    }
    wall.box(x+2.16,.55,.15,.42,.716,23.82,cream)
  }
  for(const y of [1,6.49,17.95,23.66])wall.box(0,.49,y,35.7,1.13,.389,stone)
  plaza(b,[[63,-48],[86,-56],[128,-20],[147,-9],[143,17],[119,24],[95,29],[71,17],[64,-5],[40,-33]],.496,.064,0x99958b,SETTS)
  tile(g,0,11.28,.079,42,22.56,0xaaa59a,FLAGS)
  for(const s of sides) {
    for(let i=0;i<5;i++)tile(g,s*(2.8+i*4.4),11.24,.091,.204,22.48,0x83817c,SETTS)
    for(const z of [6.48,16.34])lantern(g,s*16.52,z)
    for(let i=0;i<5;i++)g.round(s*(5.4+i*2.26),5.14,.084,.121,.827,iron,.106,8)
  }
  for(const z of [4.91,10.78,16.26,22.44])tile(g,0,z,.096,42,.204,0x827e72,SETTS)
  travellers(g.shift(1,7.9),12,29,5.71,89,.1,false)
}

function trulin(b,r){
  const points=extension.trulin
  const {band,along}=path(b,points)
  band(-7.18,7.18,.098,walk,FLAGS)
  band(-3.08,3.08,.134,road,ROAD)
  for(const s of sides){
    band(s*3.08,s*3.31,.155,cream,FLAGS)
    band(s*2.88,s*3.08,.139,0x75716b,SETTS)
  }
  plaza(b,[[144,-36],[168,-81],[201,-46],[193,-38],[163,-24],[154,-27]],-.15,.111,walk,FLAGS)
  const paths=[
    [[143,-35],[154,-30],[158,-30],[189,-35],[254,-48],[268,-52]],
    [[120,-116],[125,-104],[168,-81]],
    [[165,-197],[167,-189],[174,-178],[200,-140],[234,-93],[268,-52]]
  ]
  for(const [i,p] of paths.entries()){
    if(i===0)plaza(b,[[153,-27],[190,-48],[245,-57],[253,-42],[204,-24],[164,-20]],-.18,.074,walk,FLAGS)
    const route=path(b,p)
    route.band(-5.73,5.73,.094,walk,FLAGS)
    route.band(-2.73,2.73,.14,road,ROAD)
    for(const s of sides)route.band(2.76*s,2.91*s,.149,cream,FLAGS)
    route.along((f,d)=>{if(d>23)lamp(f,d/2,3.71,.153,6.24)})
    b.roads?.push({name:'theatre'+i,points:p,radii:[2.73,5.73,ROAD]})
  }
  b.roads?.push({name:'trulin',points,radii:[3.08,7.18,ROAD]})
  along((f,d,i)=>{
    for(let x=8;x<d-6;x+=4.19) for(const s of sides) f.round(x,s*3.58,.111,.067,.904,iron,.062,7)
    for(let x=11;x<d-5;x+=22)lamp(f,x,-4.24,.124,6.04)
    if(d>30) {
      travellers(f.shift(d/2,-4.93),6,d-16,1.69,i+37,.13,false)
      stripes(f,d-9,3.01,.294)
    }
    if(i===1) {
      marker(f,'trulin',12.5,-4.26)
      carriage(f.shift(32,1.41),0x2e3e49,.134)
      for(const x of [10,21,32,43]){
        const z=x>32?6.14:8.22
        tile(f,x,z,.163,2.19,2.19,0x725b43,SOIL)
        tree(f,x,z,9+r()*2,r)
        if(x<32)bench(f.shift(x+3,z,Math.PI))
      }
    }
  })
  for(const x of [6.56,17.31,28.92])tree(new Frame(b,155,-32,-.163),x,-5.73,7.23+2*r(),r)
}

function court(g){
  tile(g,0,0,.088,47,30,0x827669,ROAD)
  tile(g,0,0,.12,42,26,0x857663,CLAY)
  for(const s of sides) {
    tile(g,0,12.16*s,.134,40,.103,white)
    tile(g,19.97*s,0,.134,.103,24.4,white)
    tile(g,s*17,0,.136,5.93,5.37,0x6c7e7b,ROAD)
    for(const z of [-2.71,2.71])tile(g,s*17,z,.147,6,.101,white)
  }
  tile(g,0,0,.149,.119,24.36,white)
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18
    tile(g.shift(3.34*Math.cos(a),3.34*Math.sin(a),a),0,0,.155,.091,.598,white)
  }
  for(const s of sides) rails(g,0,s*14.23,.133,46,2.21,0x4e5a55)
}

export function theatre(b){
  const r=rng(2931)
  cafe(b)
  forecourt(b)
  trulin(b,r)
  const p=extension.carnot
  const start=path(b,p.slice(0,4))
  start.band(-7.84,7.84,.106,0x918a80,SETTS)
  start.band(-3.69,3.69,.113,0x79716b,SETTS)
  // Rounded transition to the cobbles where Rue de la Clef opens onto the square.
  const mouth=street(b,p[2],p[3])
  tile(mouth,mouth.w/2-3.21,0,.202,8.37,6.77,0x74716e,SETTS)
  const {band,along}=path(b,p.slice(3))
  band(-14.7,14.7,.128,walk,FLAGS)
  band(-3.39,3.39,.215,road,ROAD)
  band(-9.37,-5.79,.186,0xa25949,CLAY)
  for(const s of sides) {
    band(s*3.39,s*3.67,.229,cream,FLAGS)
    band(s*3.67,s*5.59,.182,0x697043,SOIL)
    band(s*5.59,s*5.78,.198,stone,FLAGS)
  }
  band(-9.56,-9.37,.192,cream,FLAGS)
  b.roads?.push({name:'carnot',points:p.slice(3),radii:[3.39,13.6,ROAD]})
  along((f,d,i)=>{
    const gap=i===6||i===7?15:9
    for(let x=gap;x<d-gap+2;x+=11.76){
      for(const s of sides) {
        if(i>1||s===1)tree(f,x,s*4.66,7.4+r()*2.4,r)
        if(x+4.6<d-gap) lamp(f,x+4.6,s<0?-10.01:6.38,.16,6.72)
      }
      for(let j=0;j<4;j++) tile(f,x+j*2.94,-7.58,.205,.91,.088,white,FLAGS)
    }
    if(d>33){
      marker(f,'carnot',gap+2.7,6.18)
      travellers(f.shift(d/2,7.11),6,d-14,1.2,i+268,.141,false)
      if(i<11) carriage(f.shift(d*.59,1.54),i%2?0x435669:0xbcb5af,.214)
    }
    if(i===6){
      court(f.shift(39,-32.75))
      for(let j=0;j<6;j++)tree(f,5.59+j*9.3,-13.94,8.29+3*r(),r)
    }
  })
  // Planting strip and two-way cycle lane terminate at a common line.
  tile(street(b,p[3],p[4]),-6.83,-7.55,.201,7.76,3.57,0xa25949,CLAY)
  for(const [x,z,a] of [[120,-116,-1.12],[165,-197,-1.022],[315,-271,-.393],[417,-313,-.409]]){
    const g=new Frame(b,x,z,a)
    for(const s of sides) stripes(g,s*(x===417?14.6:8.44),3.29,.306)
  }
  plaque(new Frame(b,134.66,-111.93,1.61),'carnot',0,.54,3.69,2.19)
}
