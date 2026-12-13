import {Frame,beam,LIMESTONE,SLATE,ZINC} from './geometry.js'
import {archHead,sash,segmentalCornice} from './stonework.js'
import {fascia} from './signs.js'

const shell=0xd7cbb4,stone=0xe4d9c2,light=0xf0e5cd,shadow=0xac9b84,
  bronze=0x272627,slate=0x9da3b1,glass=0x323d48, sides=[-1,1],pi=Math.PI

function gallery(f,x,y,w,h) {
  const r=w/2
  f.face(x,.064,y-.09,w+.42,h+.22,shadow)
  sash(f,x,.086,y,w,h,glass,bronze,4,3)
  for(const s of sides)f.box(x+s*(r+.16),.189,y,.344,.357,h,stone)
  archHead(f,x,.094,y+h,r,r,.363,stone,glass,.304,23)
  for(let j=0;j<=12;j++){
    const a=pi*j/12
    const at=(angle,r)=>[x+Math.cos(angle)*r,y+h+Math.sin(angle)*r,.144]
    beam(f,at(a,0),at(a,r),.061,bronze)
    if(j) for(const d of [.59,.95])beam(f,at(a,d*r),at(a-pi/12,d*r),.082,bronze)
  }
  f.box(x,.281,y+h+r-.12,.4,.49,.605,light,0,.62,.51)
  for(let i=-8;i<=8;i++) f.box(x+w*i/17,.37,y,.082,.09,.51,stone,0,.127,.117)
  f.box(x,.359,y+.51,w+.22,.29,.104,light)
}

function column(f,x){
  f.box(x,.4,6.68,1.5,1.19,1.21,stone,LIMESTONE)
  f.round(x,.56,7.94,.56,9.16,stone,.493,20)
  for(const [y,r,h,t] of [[7.71,.79,.24,.64],[7.93,.68,.174,.64],[16.93,.62,.184,.63],[17.09,.6,.63,.85],[17.68,.87,.185,.83]])f.round(x,.56,y,r,h,light,t,16)
  for(let i=-2;i<=2;i++){
    const z=.56+Math.sqrt(.62**2-(i*.257)**2)
    f.round(x+i*.257,z,17.04,.099,.491,light,.177,7)
  }
  f.box(x,.53,17.78,1.9,1.55,.239,stone)
}

function swag(f,x,y,z,w,drop){
  const at=t=>[x+w*t/2,y-drop*(1-t*t),z+.16*Math.cos(t*2)]
  for(let j=-7;j<7;j++){
    beam(f,at(j/7),at((j+1)/7),.177,stone)
    if(j%2===0){
      const [u,v,p]=at(j/7)
      f.round(u,p,v-.226,.068,.334,light,.167,7)
    }
  }
}

// Pleated drapery on the two panels and on the allegorical group above the attic.
function relief(f,x,y,z,h,turn){
  const p=(u,v,d)=>[x+turn*u*h,y+v*h,z+d*h]
  const form=[[0,0,.186],[.09,.03,.155],[.33,.062,.137],[.51,-.018,.099],[.61,-.049,.109],[.708,-.03,.16],[.793,0,.13],[.823,.01,.047],[.87,0,.035],[.91,.01,.071],[.96,.025,.065],[1,.04,.006]]
  const at=([v,u,r],i)=>{
    const a=i*pi/15,w=r*(v<.79?1+.153*Math.cos(11*a+v*6):1)
    return f.p(...p(u+w*Math.cos(a),v,w*Math.sin(a)*.77))
  }
  for(let i=1;i<form.length;i++)for(let j=0;j<30;j++){
    const a=form[i-1],b=form[i]
    f.b.quad(at(a,j),at(a,j+1),at(b,j+1),at(b,j),i%2?stone:shell)
  }
  for(const s of sides){
    const elbow=p(.213*s,s>0?.64:.54,.128)
    beam(f,p(.097*s,.766,0),elbow,h*.066,stone)
    beam(f,elbow,p(.095*s,s>0?.83:.44,.167),h*.046,light)
  }
  f.round(x,z+h*.058,y+h*.908,.013*h,h*.032,light,.008*h,7)
}

function entrance(f){
  for(let i=0;i<10;i++)f.box(0,1.76+i*.265,.019,36.96-i*.027,1.01,1.49-i*.145,0xb3a796,LIMESTONE)
  for(let j=0;j<12;j++) f.face(0,.038,1.61+j*.419,37.23,.035,shadow)
  for(const [y,h,d] of [[1.53,.208,.71],[6.47,.24,1.41],[6.76,.33,1.86],[17.87,.3,1.72],[18.89,.28,1.66],[19.41,.38,2.52],[20,.233,2.26],[23.69,.34,1.28]])
    f.box(0,d*.25,y,37.42+d*.48,d,h,stone)
  for(let i=-1;i<=1;i++){
    const x=i*5.72
    gallery(f,x,7.16,3.79,6.95)
    f.box(x,.155,1.41,3.22,.35,4.72,shadow)
    sash(f,x,.352,1.5,2.69,4.23,0x1f2024,bronze,4,3)
    f.box(x,.62,5.89,3.87,1.28,.428,light)
    for(const s of sides){
      f.box(x+s*1.58,.42,1.43,.297,.62,4.48,stone,LIMESTONE)
      f.box(x+s*1.54,.57,5.24,.34,.765,.66,shell,0,.518,1.14)
      f.box(x+s*.24,.391,3.06,.058,.091,.779,0xbf965a)
    }
    f.box(x,.286,7.73,5.18,.252,.213,light)
  }
  for(const s of sides) {
    for(const x of [2.86,8.58,15.69])column(f,s*x)
    for(const x of [2.86,8.58]){
      f.box(s*x,1.204,8.15,1.26,.068,9.08,0x692042)
      fascia(f,'opera',s*x,1.259,8.55,1.02,8.21,true)
    }
    const x=s*12.13
    f.box(x,.098,7.87,3.41,.29,8.78,shadow)
    f.face(x,.26,8.04,3.07,8.49,shell)
    f.box(x,.48,7.09,3.71,.99,.564,light)
    relief(f,x,7.64,.646,7.86,-s)
    swag(f,x,16.31,.57,3.12,.704)
    for(const y of [5.81,6.27])swag(f,x,y,.526,3.31,.714)
    for(const u of [9.33,15.16]){
      f.box(s*u,.21,2.38,1.63,.34,2.35,bronze)
      f.face(s*u,.411,2.51,1.39,2.09,u===9.33?0x803744:0x485762)
      fascia(f,'opera',s*u,.439,3.78,1.21,.519)
    }
    for(let j=0;j<22;j++)f.face(17.36*s,.052,7.26+j*.479,2.47,.034,shadow)
    for(const x of [8.74,14.82,17.89]){
      f.box(s*x,.23,23.48,.913,1.19,.971,stone)
      f.round(s*x,.211,24.37,.348,.79,light,.529,10)
      f.round(s*x,.211,25.14,.553,.61,stone,.087,10)
    }
    f.box(x,.119,20.46,6.64,.336,2.64,shadow)
    f.box(x,.302,20.62,6.27,.29,2.33,shell)
    for(const j of sides)swag(f,x+j*1.49,22.41,.514,2.74,.92)
    relief(f,s*2.88,21.17,.679,5.97,-s)
    relief(f,s*4.65,20.56,.804,3.79,s)
    swag(f,s*3.11,24.37,1.41,5.08,2.18)
  }
  for(let i=-33;i<=33;i++)f.box(i*.547,1.01,19.01,.24,.431,.396,light)
  segmentalCornice(f,0,.147,23.94,3.07,11.04,.517,stone,1.52,shell)
  relief(f,0,22.21,1.42,7.73,1)
  for(const s of sides)for(let i=0;i<6;i++)beam(f,[s*.66,24.26,1.48],[s*(1.44+i*.315),28.36-i*.412,1.24],.241,light)
}

function flank(g,w,n){
  const step=w/n
  for(const y of [1.16,6.79,17.87,19.61,22.37,23.78])g.box(0,.196,y,w+.18,.833,.297,stone)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    g.box(x-step*.5+.25,.163,1.39,.52,.479,18.17,stone,LIMESTONE)
    if(!i||i===n-1){
      gallery(g,x,7.45,3.31,7.41)
      segmentalCornice(g,x,.357,18.71,1.27,step,.316,stone,.817,shell)
    } else {
      g.box(x,.041,7.21,step-.93,.08,9.46,0xc5b8a2,LIMESTONE)
      for(let j=-1;j<=1;j++){
        const u=x+j*1.14
        sash(g,u,.123,8.33,.93,5.86,glass,bronze,2,5)
        sash(g,u,.136,14.7,.93,1.42,glass,bronze,2,2)
      }
      g.box(x,.194,16.21,4.03,.36,.253,light)
    }
    g.box(x,.173,5.49,3.42,.546,.336,light)
    sash(g,x,.174,i%3===0?.174:1.69,2.57,i%3===0?5.27:3.74,i%3===0?bronze:glass,bronze,4,4)
    g.face(x,.124,20.57,2.46,1.41,shadow)
    g.face(x,.162,20.68,2.29,1.17,shell)
  }
}

export function opera(b){
  const f=new Frame(b,109.52,-28.41,.496)
  f.box(0,-33.41,0,37.24,66.82,23.95,shell,LIMESTONE)
  entrance(f)
  for(const s of sides)flank(f.shift(s*18.62,-33.41,-s*pi/2),66.82,12)
  flank(f.shift(0,-66.82,pi),37.24,7)
  f.slab(0,-33.41,23.96,37.21,66.81,0xbec1bf,ZINC)
  for(const s of sides){
    f.box(s*14.71,-6.52,23.93,7.38,12.49,3.41,slate,SLATE,6.31,10.3)
    f.box(s*14.71,-6.52,27.34,6.21,10.11,.241,0x676f74)
  }
  f.box(0,-6.46,23.98,21.65,12.53,2.02,0xb3bdc3,ZINC,21.52,.19)
  f.round(0,-26,24,12.54,1.98,0xaab2b3,10.64,56)
  f.round(0,-26,25.98,10.64,1.6,0xb1bcbd,4.15,56)
  f.round(0,-26,27.58,4.15,1.493,0x97a5a9,3.87,36)
  for(let i=0;i<32;i++){
    const g=f.shift(0,-26,i*pi/16)
    beam(g,[0,24,12.56],[0,26.07,10.67],.088,shadow)
    beam(g,[0,26.07,10.67],[0,27.67,4.14],.076,0x77868b)
    g.box(0,4.04,27.59,.108,.172,1.47,slate)
  }
  f.round(0,-26,29.07,4.17,.614,0xbcc5c5,.31,48)
  f.box(0,-52.64,24,31.54,26.56,2.96,stone,LIMESTONE)
  f.box(0,-52.64,26.94,32.02,27.06,7.22,slate,SLATE,22.49,17.4)
  f.box(0,-52.64,34.16,22.55,17.59,.41,0x999b98,ZINC)
  for(const s of sides){
    for(let i=-2;i<=2;i++){
      f.round(i*4.87,-52.64+s*11.32,29.13,.69,1.1,stone,.61,10)
      f.round(i*4.87,-52.64+s*11.32,30.22,.75,.56,slate,.091,10)
    }
    for(const j of sides)beam(f,[s*16,26.98,-52.64+j*13.52],[s*11.24,34.18,-52.64+j*8.71],.14,0x81847f)
  }
  for(let i=-3;i<=3;i++)f.box(i*2.66,-52.64,34.47,2.58,10.14,1.32,0x79878e,0,.19,10.14)
}
