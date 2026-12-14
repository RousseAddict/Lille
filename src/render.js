import { facadeShader } from './frontage.js'
import { MobileCity } from './mobile.js'
import { StreetRelief } from './streetRelief.js'
import { districts } from './districts.js'
import { civicDistrict } from './civic.js'
import { paving, orbitFloor, pavementShader } from './paving.js'
import { quarters } from './quarters.js'
import { downtown } from './downtown.js'
import { district } from './stations.js'
import { signs } from './signs.js'
import { Finish } from './finish.js'
import * as THREE from 'three'
import { Batch, MIRROR, POLISHED_STEEL } from './geometry.js'
import { terrain } from './vollant.js'
import { deesse } from './deesse.js'
import { landmarks } from './landmarks.js'

export const lights = [
  {
    label: 'Morning',
    dir: [0.8, 0.69, 0.6],
    sun: [1.06, 0.99, 0.88],
    ambient: [0.55, 0.64, 0.76],
    haze: [0.76, 0.84, 0.9],
  },
  {
    label: 'Daylight',
    dir: [-0.52, 1.35, 0.86],
    sun: [1.09, 1.04, 0.95],
    ambient: [0.59, 0.65, 0.74],
    haze: [0.75, 0.83, 0.89],
  },
  {
    label: 'Golden hour',
    dir: [-0.94, 0.57, 0.46],
    sun: [1.34, 1.02, 0.71],
    ambient: [0.51, 0.55, 0.646],
    haze: [0.925, 0.828, 0.76],
  },
  {
    label: 'Blue hour',
    dir: [-0.84, 0.31, -0.77],
    sun: [0.65, 0.48, 0.47],
    ambient: [0.34, 0.46, 0.67],
    haze: [0.46, 0.55, 0.68],
  },
]

function clockMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  c.translate(256, 256)
  function disc(r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.fill()
  }
  disc(256, '#c59e54')
  disc(244, '#825e33')
  disc(232, '#e4bc69')
  disc(222, '#2c3944')
  disc(148, '#eed389')
  disc(141, '#546173')
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 52px Georgia'
  for (let i = 0; i < 60; i++) {
    c.fillStyle = '#ffe2a4'
    c.fillRect(-2, -217, 4, 12)
    if (i % 5 === 0)
      c.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5], 0, -179)
    c.rotate(Math.PI / 30)
  }
  for (const a of [-0.98, 1.88]) {
    c.rotate(a)
    c.fillStyle = '#fbd672'
    c.fillRect(-9, -145, 18, 164)
  }
  disc(22, '#ae7c33')
  return new THREE.CanvasTexture(canvas)
}

const vertexShader = `
  attribute vec4 ink;
  varying vec3 world;
  varying vec3 sculpted;
  varying vec3 tint;
  varying vec2 coord;
  varying float kind;
  uniform mat4 sunMatrix;
  varying vec3 sunPos;
  void main() {
    world=position;
    tint=ink.rgb/255.;
    kind=ink.w;
    coord=uv;
    sculpted=vec3(0.);
    if(kind==45. && uv.x>=2.){
      vec2 xy=uv-vec2(uv.x>4.5?6.:3.,0.);
      sculpted=vec3(xy,(uv.x>4.5?-1.:1.)*sqrt(max(0.,1.-dot(xy,xy))));
    }
    sunPos=(sunMatrix*vec4(position,1.)).xyz*.5+.5;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }`
const treeTest = `
  vec3 leaves=texture2D(trees,coord).rgb;
  if(leaves.b>.405)discard;
`
const shadowFragment = `
  varying float kind;
  varying vec2 coord;
  uniform sampler2D trees;
  void main(){
    if(abs(kind-7.)<.1){${treeTest}}
    gl_FragColor=vec4(1.);
  }`
const fragmentShader = `
  uniform vec3 sunDir, sunColor, ambient, haze;
  uniform float blue, zoom, texel, bias;
  uniform sampler2D facades, monuments, surfaces, trees, city, old, farMap, dial, stations, sky, signmap, place, rang, quartier;
  uniform highp sampler2DShadow depths;
  uniform highp sampler2D heights;
  uniform vec2 waterPixel;
  uniform float mirror;
  varying vec3 world,tint,sunPos,sculpted;
  varying float kind;
  varying vec2 coord;
  float sat(float a){return clamp(a,0.,1.);}
  float noise(vec2 p){return fract(52.982* fract(dot(p, vec2(.06711056,.00583715))));}
  float roomHash(vec2 p){
    vec3 s=fract(p.xyx*vec3(.1031,.11369,.13787));
    s+=dot(s,s.yzx+19.19);
    return fract((s.x+s.y)*s.z);
  }
  float field(vec2 p){
    vec2 a=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(roomHash(a),roomHash(a+vec2(1.,0.)),u.x),
               mix(roomHash(a+vec2(0.,1.)),roomHash(a+1.),u.x),u.y);
  }
  vec3 pattern(sampler2D tex,vec2 q,vec2 origin,vec2 size){
    return textureGrad(tex,origin+fract(q)*size,dFdx(q)*size,dFdy(q)*size).rgb;
  }
  float visibility(float angle){
    float fade=smoothstep(.41,.5,max(abs(sunPos.x-.5),abs(sunPos.y-.5)));
    if(fade>=1.)return .82;
    float depth=sunPos.z-bias*(.46+1.6*sqrt(1.-angle*angle)/max(angle,.25));
    vec2 off=vec2(.84,.36)*texel;
    float shadow=texture(depths,vec3(sunPos.xy+off,depth))
      +texture(depths,vec3(sunPos.xy-off,depth))
      +texture(depths,vec3(sunPos.xy+vec2(-off.y,off.x),depth))
      +texture(depths,vec3(sunPos.xy+vec2(off.y,-off.x),depth));
    return mix(.25*shadow,.82,fade);
  }
  // Trace the reflected ray through a top-down capture of the real meshes.
  // The static depth map includes the hand-modelled towers, trees and sheds.
  vec3 surroundings(vec3 ray, float dist){
    vec2 skyUV=vec2(atan(ray.x,-ray.z)/3.141593+.5,.114+max(ray.y,0.)*1.52);
    vec3 clouds=textureLod(sky,skyUV,2.).rgb;
    clouds=mix(haze,clouds,smoothstep(-.055,.075,ray.y));
    #ifdef MOBILE
    return clouds;
    #else
    vec3 hit=world;
    float travel=3.,top=0.;
    if(dist<680. && mirror<=0.){
      for(int i=0;i<17;i++){
        hit=world+travel*ray;
        vec2 uv=(hit.xz-vec2(730.,-42.))*vec2(1.,-1.)/1024.+.5;
        if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)break;
        top=128.*(1.-textureLod(heights,uv,0.).r);
        if(hit.y<=top+.32 || hit.y>120.)break;
        travel=travel*1.226+1.9;
      }
    }
    if(hit.y>top+.32){
      if(ray.y>-.05)return clouds;
      hit=world-ray*min(520.,world.y/(-ray.y));
      top=0.;
    }
    vec3 town=textureLod(city,hit.xz*vec2(1.,-1.)/4096.+.5,min(2.,travel*.009)).rgb;
    if(top>4. && hit.y<top-1.5) {
      vec2 room=vec2((hit.x+hit.z)/2.2,hit.y/3.5);
      float frame=step(.18,fract(room.x))*step(.32,fract(room.y));
      vec3 facade=town*.55+vec3(.27,.27,.25);
      town=mix(facade,facade*vec3(.34,.41,.48),frame);
    }
    return mix(town,clouds,.08+.35*smoothstep(90.,400.,travel));
    #endif
  }
  vec3 centreGround(vec2 p){
    return texture2D(old,(p*vec2(1.,-1.)/1024.+.5)*.75).rgb;
  }
  vec3 courtyardGround(vec3 base, vec2 p){
    // Pixel positions in the 4096 atlas assembled in prepare.mjs.
    vec2 q=(p-vec2(-976.,-1424.))/vec2(1536.,974.);
    if(all(greaterThan(q,vec2(0.))) && all(lessThan(q,vec2(1.)))){
      vec2 t=vec2(q.x,q.y*2.);
      vec2 pad=min(q,1.-q)*vec2(1536.,974.);
      bool lower=t.y>=1.;
      vec2 span=vec2(2560.,1024.);
      vec2 uv=lower?vec2(3072.+(2.-t.y)*span.y,1024.+t.x*span.x):t*span;
      uv.y=4096.-uv.y;
      // Keep derivatives local to each strip at the right-angle seam.
      vec2 dx=dFdx(t)*span/4096.,dy=dFdy(t)*span/4096.;
      vec3 tile=textureGrad(old,uv/4096.,lower?-dx.yx:vec2(dx.x,-dx.y),lower?-dy.yx:vec2(dy.x,-dy.y)).rgb;
      base=mix(base,tile,smoothstep(0.,22.,min(pad.x,pad.y)));
    }
    bool west=p.y<0.;
    vec2 extent=west?vec2(490.,462.):vec2(551.,534.);
    q=(p-(west?vec2(-930.,-501.):vec2(-334.,469.)))/extent;
    if(all(greaterThan(q,vec2(0.))) && all(lessThan(q,vec2(1.)))){
      vec2 uv=vec2((west?2560.:3328.)+q.x*768.,4096.-q.y*1024.)/4096.;
      vec2 edge=min(q,1.-q)*extent;
      base=mix(base,texture2D(old,uv).rgb,smoothstep(0.,22.,min(edge.x,edge.y)));
    }
    return base;
  }
  void main(){
    vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
    vec3 eye=cameraPosition-world;
    float dist=length(eye);
    eye=normalize(eye);
    int k=int(kind+.5);
    if(mirror<0.){
      if(world.y<=.068 || k==12)discard;
      normal=-normal;
    }
    vec3 albedo=tint, emission=vec3(0.);
    float window=0.,gloss=0.,ao=1.;
    vec2 p=world.xz;
    if(k==54||k==55){
      // Retain the broad colour variation of the rail yard underneath
      // the grass. The new park no longer has the bare construction soil.
      vec3 aerial=texture2D(city,p*vec2(1.,-1.)/4096.+.5).rgb;
      vec2 q=k==55?p*vec2(.077,.268):p*.123;
      float growth=.44*field(q*.24)+.32*field(q)+.24*field(q*4.2);
      float fine=noise(floor(p*43.))-.5;
      vec3 green=mix(vec3(.204,.267,.093),tint*1.19,smoothstep(.27,.72,growth));
      vec3 dry=k==55?mix(vec3(.598,.493,.357),aerial,.34):vec3(.649,.575,.336);
      float edge=k==55?.66:.365;
      albedo=mix(dry,green,smoothstep(edge-.124,edge+.064,growth));
      albedo*=.764+.30*field(p*1.72)+.135*field(p*8.)+.19*fine;
      albedo=mix(albedo,aerial,k==55?.251:.073);
    }else if(k==45){
      if(dot(sculpted,sculpted)>.1){
        vec3 reliefNormal=normalize(sculpted);
        normal=normalize(mix(normal,faceforward(reliefNormal,-normal,reliefNormal),.86));
      }
      // Mottled verdigris and the brighter, burnished edges of the bronze.
      // Sample the casting in three dimensions, even on steep folds.
      vec3 q = floor(world*123.);
      float grain = roomHash(q.xz+q.y*vec2(9.,23.));
      vec3 flecks=floor(world*23.);
      float bloom = smoothstep(.36,.89,.59*roomHash(flecks.xy+flecks.z*vec2(13.,7.))+.33*grain);
      albedo=tint*(.68+.12*grain)*mix(vec3(1.),vec3(.91,1.18,1.22),bloom);
      albedo+=vec3(.024,.029,.033)*sat(normal.y);
      float rim = pow(1.-sat(dot(normal,eye)),3.);
      emission+=vec3(.061,.079,.091)*rim+blue*vec3(.083,.091,.095);
      gloss=.135+.055*grain;
    }else if(k==46){
      vec2 q=world.xz+world.y*vec2(.77,.539);
      float grain=roomHash(floor(world.xz*85.)+floor(world.y*85.)*vec2(11.,4.))-.5;
      float weather=sin(q.x*3.4+2.1*sin(q.y*5.5))*.036;
      albedo*=1.+.173*grain+weather;
      gloss=.055;
      emission=blue*tint*vec3(.52,.38,.21);
    }else if(k==1||k==2){
      vec3 wall;
      if(k==1){
        float slot=floor(coord.x/64.);
        vec2 index=vec2(mod(slot,4.),1.-floor(slot*.25));
        vec2 q=vec2(coord.x,clamp(coord.y,.002,.998));
        wall=pattern(facades,q,index*vec2(.25,.5)+.002,vec2(.246,.496));
      }else wall=texture2D(monuments,coord).rgb;
      albedo*=wall;
      window=(1.-smoothstep(.2,.35,wall.r))*step(.03,wall.b);
    }else if(k>=3 && k<=6){
      vec2 tile=vec2(mod(kind-3.,2.),1.-floor((kind-3.)*.5));
      albedo*=pattern(surfaces,coord,tile*.5+.003,vec2(.494));
      gloss=k==5?.15:.047;
      if(k!=6)ao=.97;
    }else if(k==7){
      ${treeTest}
      albedo*=leaves*vec3(.74,.72,.69);
      normal=vec3(0.,1.,0.);
      ao=.55+.39*sat(world.y*.1);
    }else if(k==8){
      float radius=max(abs(p.x),abs(p.y));
      vec3 base=texture2D(farMap,p*vec2(1.,-1.)/12288.+.5).rgb;
      if(radius<2048.)base=mix(texture2D(city,p*vec2(1.,-1.)/4096.+.5).rgb,base,smoothstep(1970.,2048.,radius));
      // East and west extensions occupy opposite quadrants of the same atlas.
      vec2 outerUV=(p-vec2(p.x<0.?-4608.:1536.,-768.))/3072.;
      if(all(greaterThan(outerUV,vec2(0.))) && all(lessThan(outerUV,vec2(1.)))){
        vec2 uv=vec2(outerUV.x,1.-outerUV.y)*.5+(p.x<0.?vec2(.5):vec2(0.));
        vec2 edge=min(outerUV,1.-outerUV)*3072.;
        base=mix(base,texture2D(dial,uv).rgb,smoothstep(0.,42.,min(edge.x,edge.y)));
      }
      vec2 west=p-vec2(-1792.,1408.);
      float westRadius=max(abs(west.x),abs(west.y));
      if(westRadius<768.)base=mix(texture2D(dial,vec2(.25,.75)+west*vec2(1.,-1.)/3072.).rgb,base,smoothstep(720.,768.,westRadius));
      vec2 southUV=(p-vec2(-2048.,1536.))/vec2(3072.,1024.);
      if(all(greaterThan(southUV,vec2(0.)))&&all(lessThan(southUV,vec2(1.)))){
        vec2 edge=min(southUV,1.-southUV)*vec2(3072.,1024.);
        base=mix(base,texture2D(dial,vec2(.5+southUV.x*.5,.5-southUV.y*.25)).rgb,smoothstep(0.,48.,min(edge.x,edge.y)));
      }
      vec2 campus=(p-vec2(-3072.,1536.))/3072.;
      if(all(greaterThan(campus,vec2(0.)))&&all(lessThan(campus,vec2(1.)))){
        vec2 edge=min(campus,1.-campus)*3072.;
        float fade=smoothstep(0.,56.,min(edge.x,edge.y));
        if(p.x>-2048.)fade*=smoothstep(2400.,2550.,p.y);
        base=mix(base,texture2D(dial,vec2(.625+campus.x*.375,.25-campus.y*.25)).rgb,fade);
      }
      if(radius>=485.)base=courtyardGround(base,p);
      if(radius<512.)base=mix(centreGround(p),base,smoothstep(485.,512.,radius));
      vec2 rail=p-vec2(812.,142.);
      float region=max(abs(rail.x),abs(rail.y));
      if(region<512.)base=mix(texture2D(stations,rail*vec2(1.,-1.)/1024.+.5).rgb,base,smoothstep(473.,512.,region));
      if(region<480. && p.x<510.){
        vec2 v=mat2(-.178,-.984,.984,-.178)*(p-vec2(449.5,65.));
        float amt=1.-smoothstep(.68,1.,max(abs(v.x)/38.,abs(v.y-8.)/16.));
        vec3 plaza=pattern(surfaces,v/6.,vec2(.503,.003),vec2(.494));
        base=mix(base,.36*base+.67*plaza,amt);
      }
      if(radius<440.){
        vec2 a=mat2(.848,-.53,.53,.848)*(p-vec2(-6.,23.));
        vec2 h=mat2(.59,-.81,.81,.59)*(p-vec2(76.,-29.));
        float m=1.-smoothstep(.8,1.,min(max(abs(a.x)/43.,abs(a.y)/68.),max(abs(h.x)/69.,abs(h.y)/24.)));
        vec2 street=mat2(.823,.568,-.568,.823)*(p-vec2(55.,44.));
        m=max(m,1.-smoothstep(.84,1.,max(abs(street.y)/18.,abs(street.x)/65.)));
        vec2 corner=mat2(.63,-.777,.777,.63)*(p-vec2(114.,35.));
        m=max(m,1.-smoothstep(.73,1.,max(abs(corner.x)/49.,abs(corner.y)/14.)));
        // Extend the continuous paving to the Bourse entrances and the north corner.
        m=max(m,1.-smoothstep(14.,27.,distance(p,vec2(36.,27.))));
        m=max(m,1.-smoothstep(20.,31.,distance(p,vec2(-34.,-7.))));
        m=max(m,1.-smoothstep(16.,29.,distance(p,vec2(111.,1.))));
        m=max(m,1.-smoothstep(15.,25.,distance(p,vec2(10.,82.))));
        vec3 pavement=pattern(surfaces,a/6.,vec2(.503,.003),vec2(.494));
        float lane=smoothstep(.44,.485,abs(fract(h.x/5.)-.5))*(1.-smoothstep(15.,20.,abs(h.y)));
        base=mix(base,mix(base,pavement,.945)*vec3(1.,.99,.98)+lane*.13-.06*step(.48,abs(fract(a.x/5.)-.5)),m);
        vec2 joints=abs(fract(street/8.)-.5);
        float grout=smoothstep(.479,.498,max(joints.x,joints.y));
        base=mix(base,base*vec3(.91,.81,.8),grout*m);
        vec2 rd=mat2(.984,-.18,.18,.984)*(p-vec2(116.,4.));
        float kerb=abs(rd.y);
        float width=1.-smoothstep(10.2,12.1,kerb);
        float lengthMask=smoothstep(-9.,12.,rd.x)*(1.-smoothstep(282.,312.,rd.x));
        vec3 footway=pattern(surfaces,rd/8.,vec2(.503,.003),vec2(.494))*.81;
        float edge=1.-smoothstep(.035,.124,abs(kerb-5.08));
        vec3 road=vec3(.284,.28,.296)+.07*noise(floor(rd*12.));
        float crossing=step(.52,fract(rd.y*.91))*(1.-smoothstep(1.6,1.75,abs(rd.x-17.)));
        float marks=max(crossing,step(kerb,.069)*step(.52,fract(rd.x/4.3)));
        road+=.33*marks+.065*step(4.68,kerb);
        base=mix(base,.95*mix(road,footway,step(5.1,kerb))+.054*base+.16*edge,lengthMask*width);
      }
      // Terrain relief outside the paved centre, including grass and exposed earth.
      float green=smoothstep(.012,.115,base.g-max(base.b,base.r*.91));
      float soil=noise(floor(p*38.))*.13+noise(floor(p*8.2))*.189+noise(floor(p*.899))*.139;
      base*=1.+(soil-.21)*green*(1.-smoothstep(120.,510.,dist));
      albedo=base*.99+vec3(.046,.043,.038);
      if(radius>2020.)albedo*=.87;
    }else if(k==9){
      vec4 sampleDial=texture2D(dial,vec2(.5,.125)+coord/8.);
      if(sampleDial.a<.45)discard;
      albedo=sampleDial.rgb;
      emission=albedo*blue*.51;
    }else if(k==10){
      vec2 grid=vec2(coord.x*14.,coord.y*32.);
      grid.x+=.5*mod(floor(grid.y),2.);
      float grout=smoothstep(.405,.496,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
      albedo=mix(vec3(.66,.34,.216)*(.88+.24*noise(floor(grid))),vec3(.85,.68,.52),grout*.69);
      if(p.x< -578.&&p.y< -20.)albedo*=vec3(.935,.839,.862);
      if(distance(p,vec2(-2093.,1348.))<13.9)albedo*=vec3(1.03,1.29,1.12);
      if(distance(p,vec2(656.,57.))<79.)albedo*=vec3(.81,.77,.72);
    }else if(k==11){
      vec2 q=fract(coord*vec2(2.5,1.48));
      window=step(.09,q.x)*step(.26,q.y);
      albedo*=mix(vec3(.51,.52,.53),vec3(.19,.26,.299)+.15*noise(floor(coord*vec2(2.5,1.48))),window);
      gloss=window*.18;
    }else if(k>=39&&k<=41){
      float row=floor(coord.y);
      float style=floor(coord.x/128.);
      float bay=mod(floor(coord.x)+style,4.);
      // Match the masonry atlas crop to each bay and keep texture gradients
      // continuous across the repeated upper storeys.
      vec2 sheet=k==39?vec2(0.,0.):k==40?vec2(2.,0.):vec2(1.,0.);
      vec2 crop,span;
      if(k==39){
        crop=vec2(4.+155.*bay,row==0.?4.:274.);
        span=vec2(153.,row==0.?245.:172.);
      }else if(k==40){
        crop=vec2(4.+155.*bay,row==0.?629.:869.);
        span=vec2(153.,row==0.?231.:191.);
      }else{
        crop=vec2(13.+152.*bay,row==0.?629.:803.);
        span=vec2(150.,row==0.?171.:222.);
      }
      vec3 brickwork=pattern(quartier,coord,(sheet+crop/1254.)/vec2(3.,2.),span/1254./vec2(3.,2.));
      window=(1.-smoothstep(.21,.35,brickwork.r))*smoothstep(.06,.19,brickwork.b);
      albedo*=brickwork*(.87+.28*roomHash(floor(coord)));
      gloss=window*.24;
      emission=blue*window*step(.57,roomHash(floor(coord)+floor(p/8.)))*vec3(.84,.58,.35);
    }else if(k==43){
      float d=fract(coord.x*21.);
      float fluting=smoothstep(.12,.23,d)-smoothstep(.71,.88,d);
      float fade=1.-smoothstep(.22,.78,fwidth(coord.x)*21.);
      albedo*=.81+fade*(.23*fluting-.19*smoothstep(.87,1.,d))+.056*noise(floor(p*12.));
      gloss=.19;
    }else if(k==42){
      vec2 uv=fract(coord);
      float rib=.09*smoothstep(.5,.94,fract(coord.x*22.))*(1.-smoothstep(.4,1.,fwidth(coord.x)*21.));
      float rail=step(.964,uv.x);
      float panes=step(.15,uv.x)*step(uv.x,.91)*step(.46,uv.y)*step(uv.y,.85);
      float mullion=max(step(.93,fract(uv.x*7.)),step(.94,fract(uv.y*5.)));
      albedo=mix(tint*vec3(.62,.66,.68)*(1.-rib-.28*rail),vec3(.21,.275,.31)+.33*mullion,panes);
      gloss=.22*panes;
      emission=blue*panes*vec3(.27,.26,.17);
    }else if(k==${MIRROR}){
      // Project each sightline back to the two opposite pavilions. The
      // museum atlas supplies detail the city depth capture cannot resolve.
      vec3 ray=reflect(-eye,normal);
      vec2 axis=vec2(-.657,.754);
      float distanceToWall=32./max(dot(ray.xz,vec2(-.754,-.657)),.04);
      float x=(coord.x/44.-.5)*70.48-.672+distanceToWall*dot(ray.xz,axis);
      float y=world.y+distanceToWall*ray.y;
      // The two ochre wings project forward of the glazed link.
      vec2 wall=vec2((abs(x)-18.)/18.,y/21.72);
      float bay=abs(fract(wall.x*3.)-.5);
      float frame=max(step(.403,bay),max(step(abs(wall.x-.5),.19)*step(.098,abs(wall.x-.5)),step(.438,abs(wall.x-.5))));
      frame=max(frame,1.-smoothstep(.24,.44,min(min(abs(y-7.),abs(y-16.76)),abs(y-21.4))));
      vec3 reflected=mix(vec3(.82,.59,.285),vec3(.428,.156,.102),frame);
      float mask=step(0.,min(wall.x,wall.y))*step(max(wall.x,wall.y),1.);
      float centre=step(abs(x),18.)*step(0.,y)*step(y,18.8);
      float beam=step(.46,abs(fract(x/5.115)-.5));
      vec3 link=mix(vec3(.24,.335,.364),vec3(.538,.54,.499),beam);
      link=mix(link,reflected,step(5.,y)*step(y,8.74));
      vec3 scene=mix(surroundings(ray,dist),reflected,.87*mask);
      scene=mix(scene,link,.81*centre);
      vec2 dotGrid=coord*vec2(32.,37.);
      float dots=1.-smoothstep(.27,.45,length(fract(dotGrid)-.5));
      float fill=mix(dots,.416,smoothstep(.18,.61,fwidth(dotGrid.x)));
      float room=roomHash(floor(coord));
      albedo=tint*(.15+.074*room)+vec3(.19,.13,.057)*(1.-fill);
      emission=scene*(.39+.41*fill)*(1.-.75*blue)+blue*vec3(.43,.272,.137)*step(.675,room);
      gloss=.35;
    }else if(k==${POLISHED_STEEL}){
      // The bright marks on the Serpent follow the twist of the ribbon.
      vec2 q=coord;
      q.y+=.26*sin(1.86*q.x);
      vec2 cell=fract(q)-.5;
      float markRadius=length(cell*vec2(2.88,2.35));
      float edge=clamp(length(fwidth(q))*.57,.045,.67);
      float polish=1.-smoothstep(.91-edge,.91+edge,markRadius);
      polish=mix(polish,.39,smoothstep(.39,.91,edge));
      vec3 ray=reflect(-eye,normal);
      albedo=mix(vec3(.043,.047,.063),vec3(.54,.56,.57),polish);
      emission=(surroundings(ray,dist)*(.105+.54*polish)+vec3(.136*polish))*(1.-.83*blue);
      gloss=.53;
    }else if(k==38){
      // Individual panes, separated by the modelled mullions.
      vec3 reflection=reflect(-eye,normal);
      float sky=smoothstep(-.22,.33,reflection.y);
      float fresnel=pow(1.-sat(dot(eye,normal)),3.);
      vec2 cell=floor(vec2(dot(world.xz,vec2(.75,-.56))*.36,world.y*.234));
      float room=roomHash(cell);
      albedo=mix(tint*(.71+.28*room),vec3(.42,.55,.64),.16*sky+.26*fresnel);
      albedo*=.92+.12*noise(floor(coord*vec2(4.,5.)));
      gloss=.27;
      emission=(.063+.61*step(.51,room))*blue*vec3(.95,.65,.36);
    }else if(k==12){
      float radius=min(length(p-vec2(-4.9,25.2)),length(p-vec2(-138.8,666.1)));
      float ripple=sin(26.*radius+2.7*sin(p.x*3.)+1.6*sin(p.y*4.));
      if (world.y>.4 && radius<8.5) {
        ripple=.27*ripple+.31*sin(p.x*31.+2.9*sin(p.y*9.))+.24*sin(24.*p.y+1.4*sin(p.x*14.));
      }
      float fleck=roomHash(floor(p*19.));
      albedo*=.73+.18*fleck+.079*ripple;
      gloss=.41;
      if(radius<8.5){
        emission+=vec3(.088,.12,.16)*(.41+.41*ripple+.18*fleck);
        emission+=vec3(.22)*exp(-4.*abs(radius-5.))*(.39+fleck);
      }
    }else if(k==13){
      albedo*=vec3(.82,.72,.62)*(.86+.14*noise(floor(world.xz*4.+world.yy*7.)));
    }
    if(k==14){
      vec2 q=fract(coord*vec2(2.,2.));
      float arch=length(vec2((q.x-.5)*1.3,max(0.,q.y-.62)*1.1));
      float bars=step(.045,abs(q.x-.5))*step(.018,abs(q.y-.54));
      albedo*=mix(vec3(1.),vec3(.19,.22,.25),step(arch,.32)*step(.09,q.y)*bars);
      albedo*=.9+.1*noise(floor(coord*vec2(7.,15.)));
    }
    if((k>=23&&k<=25)||k==31||k==32||k==34||k==35||k==37){
      vec2 section=k==25?vec2(0,1):k==31?vec2(1,1):k==32?vec2(2,1):k==34?vec2(0,0):k==37?vec2(2,0):vec2(1,0);
      vec2 regionalUV=(coord+section)/vec2(3.,2.);
      vec3 finish=k==23?texture2D(place,coord).rgb:k==24?texture2D(rang,coord).rgb:texture2D(quartier,regionalUV).rgb;
      albedo*=finish;
      window=(1.-smoothstep(.21,.39,finish.r))*smoothstep(.04,.22,finish.b);
      float lit=roomHash(floor(vec2((p.x+p.y*.73)*.51,world.y*.24)));
      float shops=1.-smoothstep(3.4,6.5,world.y);
      float flood=.11+.25*pow(.5+.5*cos((p.x+p.y)*1.97),2.);
      emission=blue*(albedo*vec3(1.,.72,.43)*flood+window*(.1+.49*step(.59,lit)+.34*shops)*vec3(.94,.62,.31));
      gloss=window*.14;
      if((k==25||k==32||k==34||k==35||k==37) && world.y<4.7)emission+=albedo*vec3(.26,.155,.049)*smoothstep(.17,.48,finish.r);
    }
    if(k==15 || k==19 || k==20 || k==36 || k==44) {
      // One UV cell represents a glazing module. Use filtered edges to keep the
      // mullions stable as the camera pulls away from the station.
      vec2 cell=floor(coord), uv=fract(coord);
      vec2 edge=min(uv,1.-uv);
      vec2 aa=clamp(fwidth(coord)*.52,.003,.36);
      float variation=roomHash(cell);
      vec2 inside=smoothstep(vec2(.023,.017)-aa,vec2(.023,.017)+aa,edge);
      float pane=inside.x*inside.y;
      vec3 reflected=reflect(-eye,normal);
      reflected.y+=(variation-.5)*.021;
      reflected.x+=.007*sin(coord.x*1.9);
      float fresnel=pow(1.-sat(dot(eye,normal)),3.);
      vec3 environment=surroundings(reflected,dist);
      float blind=step(.81,variation)*step(.42,uv.y);
      vec3 glass=tint*vec3(.145,.253,.30)*(.81+.33*variation)+vec3(.079,.065,.051)*blind;
      float band=1.-smoothstep(.15-aa.y,.15+aa.y,uv.y);
      if(k==19){
        glass*=.6;
        band=0.;
      }
      albedo=mix(vec3(.36,.405,.42),glass*(1.-.34*band),pane);
      if(k==20){
        float slot=step(.31,roomHash(cell+vec2(2.,4.)));
        pane*=slot*smoothstep(.14,.17,uv.x)*(1.-smoothstep(.83,.86,uv.x))*step(.263,uv.y)*step(uv.y,.83);
        albedo=mix(tint*(.83+.06*variation-.14*(1.-inside.x*inside.y)),glass*.74,pane);
      }
      float lit=step(.65,roomHash(floor(cell*vec2(.43,1.))+11.));
      float lamps=(.07+lit*(.2+.51*variation))*(1.-band);
      vec2 local=mat2(.929,-.369,.369,.929)*(p-vec2(486.,83.));
      if(local.x<169. && local.x> -45. && abs(local.y)<36.){
        lamps=k==19?.12+.12*variation:.29+.26*variation;
        lamps*=.6+.4*smoothstep(0.,4.,world.y);
      }
      if(world.y<11. && (distance(p,vec2(836.,-196.))<45.||distance(p,vec2(795.,-130.))<28.))lamps=.39+.23*variation;
      emission=pane*((.466+.24*fresnel+.098*variation)*environment*tint*(1.-.68*blue)+blue*lamps*vec3(1.,.68,.34));
      if(k==44){
        // The outer coloured skin is continuous from one floor to the next.
        // Filter the fine ceramic stripes as their spacing drops below a pixel.
        float stripe=cos(uv.x*6.283185*23.);
        float fade=1.-smoothstep(.014,.044,fwidth(coord.x));
        float frit=.052*stripe*fade;
        float transom=smoothstep(.015-aa.y,.015+aa.y,edge.y);
        float panel=inside.x*transom;
        float tilt=roomHash(vec2(cell.x,1.));
        float drape=step(.71,variation)*smoothstep(.25,.83,uv.y);
        albedo=mix(vec3(.071,.081,.09),tint*(.28+.13*tilt+.09*drape+frit),panel);
        emission=panel*((.46+.25*fresnel)*environment*tint*(1.-.77*blue)+blue*lamps*vec3(.87,.67,.41)*.63);
      }
      if(k==36){
        float drape=step(.38,roomHash(floor(cell*vec2(.5,1.))));
        float fold=.36+.07*sin(uv.x*62.)+.094*variation;
        float led=exp(-8.*length(vec2(uv.x-.5,(uv.y-.114)*2.)));
        albedo+=pane*(vec3(.066,.12,.15)+drape*fold*vec3(.48,.52,.56));
        emission+=blue*pane*(vec3(.035,.125,.79)+led*vec3(1.33,1.58,2.35));
      }
      gloss=.29*pane;
    }else if(k==16 || k==17) {
      vec2 grid=coord*(k==16?vec2(3.,5.):vec2(4.1,9.2));
      if(k==17)grid.x+=.5*mod(floor(grid.y),2.);
      vec2 edge=abs(fract(grid)-.5);
      vec2 aa=clamp(fwidth(grid)*.42,.001,.3);
      vec2 border=smoothstep(.486-aa,.486+aa,edge);
      float joint=max(border.x,border.y);
      float weather=noise(floor(coord*vec2(12.,7.)))*.06+noise(floor(coord*74.))*.055;
      albedo*=.86+.092*noise(floor(grid))+.76*weather-.23*joint*(1.-smoothstep(.085,.34,max(aa.x,aa.y)));
      gloss=k==16?.16:.024;
      if(k==17)emission=blue*tint*vec3(.42,.27,.117);
    }else if(k==18){
      vec4 text=texture2D(signmap,coord);
      if(text.a<.35)discard;
      albedo=text.rgb*.79;
      emission=text.rgb*(.05+.78*blue);
    }else if(k==22){
      vec3 photograph=texture2D(stations,(p-vec2(812.,142.))*vec2(1.,-1.)/1024.+.5).rgb;
      vec3 metal=pattern(surfaces,coord*vec2(.46,.21),vec2(.003,.003),vec2(.494));
      vec2 seams=abs(fract(coord)-.5);
      float joint=smoothstep(.475,.496,max(seams.x,seams.y));
      albedo=tint*(.51+.31*metal+.27*photograph+.067*noise(floor(coord))-.091*joint);
      gloss=.11;
    }else if(k==21){
      float tie=smoothstep(.26,.33,fract(coord.x*7.9));
      albedo=vec3(.22,.20,.19)*(.61+noise(floor(coord*48.))*.48+.41*tie);
    }
    if(k==1||k==2||k==11){
      vec2 room=floor(vec2((p.x+p.y)/2.7,world.y/3.6));
      if(k==1)room=floor(coord*vec2(3.,4.))+floor(p/9.);
      float lit=step(.62,noise(room));
      if(k==2)lit=.21+.7*step(.65,noise(floor(coord*vec2(9.,9.))));
      emission=window*lit*blue*vec3(.9,.58,.26);
      gloss+=window*.13;
    }
    ${facadeShader}
    ${pavementShader}
    float angle=clamp(dot(normal,sunDir),0.,1.);
    float shadow=visibility(angle);
    float facing=sat(.54+.46*normal.y);
    float spec=pow(sat(dot(normal,normalize(sunDir+eye))),19.)*gloss;
    vec3 light=(ambient*(.76+.24*facing)+vec3(.08,.048,.028)*(1.-facing));
    if(k==3||k==4||k==5) {
      float weather=noise(floor(coord*4.))*.04+noise(floor(coord*16.))*.04;
      albedo*=.91+weather;
      vec2 seam=abs(fract(coord*vec2(2.4,.32))-.5);
      if(k==5)albedo*=1.-.074*smoothstep(.455,.49,seam.x);
      if(k==4)albedo*=.96+.055*noise(floor(coord*vec2(5.,1.)));
      if(abs(normal.y)>.995 && k!=3){
        vec3 orthophoto=texture2D(city,p*vec2(1.,-1.)/4096.+.5).rgb;
        if(length(p)<490.)orthophoto=centreGround(p);
        albedo=mix(albedo,orthophoto, .19+.39*smoothstep(190.,520.,dist));
      }
    }
    light+=sunColor*(angle*.89+.065)*shadow;
    if((k<26||k>30) && k!=8 && k!=12 && k!=7){
      float bounce=(1.-smoothstep(1280.,1530.,length(p)))*(1.-angle*shadow)*(1.-blue*.66);
      light+=vec3(.164,.133,.097)*bounce;
    }
    if((k<26||k>30) && k!=8 && k!=12)ao*=.57+.43*smoothstep(.0,10.,world.y);
    if(blue>.0){
      float warm=0.;
      float tower=length(p-vec2(71.75,-59.4));
      if(k==2)warm=.32+.6*pow(.5+.5*cos(57.*coord.x),4.)*exp(-world.y*.04);
      if(tower<8. && k!=8)warm+=.42+.26*cos(.4*world.y);
      if(k==8||k>=26){
        vec2 station=mat2(-.178,-.984,.984,-.178)*(p-vec2(449.5,65.));
        warm+=.86*exp(-abs(station.y)*.145)*(1.-smoothstep(26.,36.,abs(station.x)));
        warm+=.83*exp(-length(p-vec2(836.,-196.))*.081)+.64*exp(-length(p-vec2(794.,-127.))*.093);
        vec2 a=mat2(.848,-.53,.53,.848)*(p-vec2(-6.,23.));
        float path=length(vec2(abs(a.x)-24.,mod(a.y+10.,20.)-10.));
        warm+=exp(-distance(p,vec2(-5.,25.))*.08)*.5;
        warm+=exp(-path*.28)*(1.-smoothstep(45.,57.,abs(a.y)));
        float spot=length(mod(p,vec2(37.,27.))-vec2(18.5,13.5));
        warm+=.54*exp(-spot*.34)*smoothstep(.19,.41,albedo.r);
      }
      if(k==0&&distance(p,vec2(-4.9,25.2))<4.&&world.y>1.)warm=.55;
      if(k==12)warm=.5;
      if(k==0 && distance(p,vec2(449.5,65.))<34.)warm=.3;
      if(k==0 && distance(p,vec2(444.,726.))<11.)warm=.34;
      if(k==10 && distance(p,vec2(444.,726.))<11.)warm=.53;
      if(k==1&&world.y<7.)warm+=.42*exp(-world.y*.32);
      light+=vec3(1.,.63,.28)*warm;
    }
    vec3 result=albedo*light*ao+shadow*sunColor*spec*.62+emission;
    if(k==12 && world.y<.1){
      // The Deûle and the port share one water level. Distort the reflected
      // silhouettes in screen space using two wave directions in world space.
      float fresnel=pow(1.-sat(eye.y),3.);
      float wind=sin(dot(p,vec2(1.71,5.7)))+.41*sin(dot(p,vec2(6.3,-4.8)));
      float riffle=sin(p.y*31.+sin(p.x*12.)+wind)+.66*sin(p.x*19.+wind);
      vec2 drift=vec2(.0019*wind,.0028*wind+.0031*riffle);
      vec3 reflected=haze*.86;
      #ifndef MOBILE
      if(mirror>0.)reflected=texture2D(heights,gl_FragCoord.xy*waterPixel+drift).rgb;
      #endif
      result=mix(result,reflected*vec3(.81,.94,.94),mirror*(.36+.44*fresnel))+.011*riffle;
    }
    if(mirror<0.){gl_FragColor=vec4(result,1.);return;}
    result=(result-.35)*1.07+.35;
    result=mix(result,vec3(.81)+.24*(1.-exp(-(result-.81)*4.)),step(vec3(.81),result));
    float fog=1.-exp(-max(0.,dist-zoom*.82)*.00093);
    fog=mix(fog,1.,smoothstep(2100.,5000.,dist));
    result=mix(result,haze,fog);
    gl_FragColor=vec4(result+(noise(gl_FragCoord.xy)-.5)*.014,1.);
  }`

export class CityRenderer {
  constructor(canvas, { mobile, asset, pose, requestDraw }) {
    const renderer = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: mobile ? 'low-power' : 'high-performance',
      alpha: false,
    }))
    this.tall = [
      [-2125, 2969, 49, 30],
      [-1947, 2963, 49, 32],
      [-2038, 2985, 36, 30],
      [-2036, 2874, 35, 42],
      [-2222, 3236, 40, 44],
      [-2213, 3349, 40, 40],
      [-2206, 3479, 30, 38],
      [854, 365, 75, 14],
      [844, 336, 68, 20],
      [824, 378, 68, 20],
      [665, 494, 53, 20],
      [-106, 186, 38, 6],
      [-4.9, 25.2, 22.54, 2.12],
      [61, -103, 34, 30],
      [122, 24, 39.5, 7],
      [45, 77, 40.5, 11],
      [-803, 479, 75, 6],
      [-49, 744, 32, 40],
      [-271, 553, 29, 37],
      [-33, -302, 36, 6],
      [-156, 1107, 53, 7],
      [-156, 1148, 35, 9],
      [-232, 2, 29, 39],
      ...Array.from({ length: 7 }, (_, i) => [
        -53 + (i - 3) * 13.26 * 0.822,
        -347 - (i - 3) * 13.26 * 0.57,
        40,
        10,
      ]),
      [-53, -347, 38, 24],
      [887, -190, 101, 22],
      [856, -170, 48, 24],
      [932, -94, 105, 33],
      [675, -100, 42, 48],
      [995, 134, 44, 29],
      [973, 46, 38, 12],
      [950, 117, 43, 6],
      [1046, 164, 43, 9],
      [250, 160, 69, 6],
      [-1238, 452, 39, 5],
    ]
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.9, 7900)
    this.sunCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2800)
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color()
    const small = Math.min(innerWidth, innerHeight) < 680
    const size = mobile ? 1024 : small ? 2048 : 4096
    this.size = size
    const depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType)
    depthTexture.compareFunction = THREE.LessEqualCompare
    depthTexture.minFilter = depthTexture.magFilter = THREE.LinearFilter
    this.shadows = new THREE.WebGLRenderTarget(size, size, { depthTexture })
    const uni = (this.uniforms = {})
    const set = (key, value) => {
      uni[key] = { value }
    }
    set('texel', 1 / size)
    set('bias', 0.00005)
    set('waterPixel', new THREE.Vector2())
    set('mirror', 0)
    this.reflection = new THREE.WebGLRenderTarget(1, 1)
    this.virtualCamera = new THREE.PerspectiveCamera()
    set('depths', depthTexture)
    set('sunMatrix', new THREE.Matrix4())
    // Share the dial sampler with the western aerial tile on 16-sampler GPUs.
    const inset = document.createElement('canvas')
    const scale = mobile ? 0.375 : 1
    inset.width = inset.height = 4096 * scale
    const ctx = inset.getContext('2d')
    ctx.scale(scale, scale)
    ctx.drawImage(clockMap().image, 2048, 3072)
    const western = new THREE.CanvasTexture(inset)
    western.anisotropy = 4
    set('dial', western)
    set('signmap', signs(mobile ? 0.5 : 1))
    set('warmth', 1)
    set('blue', 0)
    set('zoom', 200)
    for (const key of ['haze', 'ambient', 'sunDir', 'sunColor']) set(key, new THREE.Vector3())
    this.light(2)
    const loader = new THREE.TextureLoader()
    const campusImage = new Image()
    campusImage.src = asset('chuOrtho')
    const southImage = new Image()
    southImage.src = asset('southOrtho')
    const westImage = new Image()
    westImage.src = asset('westOrtho')
    const promises = [
      ...[
        ['portOrtho', 2048, 0],
        ['fivesOrtho', 0, 2048],
      ].map(async ([key, x, y]) => {
        const image = new Image()
        image.src = asset(key)
        await image.decode()
        ctx.drawImage(image, x, y, 2048, 2048)
        western.needsUpdate = true
      }),
      // Remaining lower right rectangle, clear of the clock face.
      campusImage.decode().then(() => {
        ctx.drawImage(campusImage, 2560, 3072, 1536, 1024)
        western.needsUpdate = true
      }),
      southImage.decode().then(() => {
        ctx.drawImage(southImage, 2048, 2048, 2048, 1024)
        western.needsUpdate = true
      }),
      westImage.decode().then(() => {
        ctx.drawImage(westImage, 0, 0, 2048, 2048)
        western.needsUpdate = true
      }),
    ]
    for (const [key, file] of Object.entries({
      facades: 'facades',
      place: 'place',
      rang: 'rang',

      monuments: 'landmarks',
      surfaces: 'surfaces',
      trees: 'trees',
      old: 'old',
      stations: 'stations',
      city: 'city',
      farMap: 'far',
      sky: 'sky',
    })) {
      promises.push(
        new Promise((resolve, reject) => {
          const tex = loader.load(
            asset(file),
            (texture) => {
              if (small && texture.image.width > 3000) {
                const image = document.createElement('canvas')
                image.width = image.height = 2048
                image.getContext('2d').drawImage(texture.image, 0, 0, 2048, 2048)
                texture.image = image
              }
              resolve()
            },
            undefined,
            reject,
          )
          tex.anisotropy = Math.min(mobile ? 2 : 8, renderer.capabilities.getMaxAnisotropy())
          if (key === 'sky') tex.wrapS = THREE.MirroredRepeatWrapping
          set(key, tex)
        }),
      )
    }
    // WebGL 2 guarantees 16 fragment samplers. Share one across the six
    // equal-sized architectural sheets and keep the original pixel density.
    const atlas = document.createElement('canvas')
    const width = Math.min(mobile ? 512 : 1254, Math.floor(renderer.capabilities.maxTextureSize / 3))
    atlas.width = 3 * width
    atlas.height = 2 * width
    const maps = new THREE.CanvasTexture(atlas)
    maps.anisotropy = Math.min(mobile ? 2 : 8, renderer.capabilities.getMaxAnisotropy())
    set('quartier', maps)
    for (const [i, file] of [
      'quartier',
      'civic',
      'boutiques',
      'flandre',
      'boulevards',
      'esquermes',
    ].entries()) {
      const img = new Image()
      img.src = asset(file)
      promises.push(
        img.decode().then(() => {
          atlas.getContext('2d').drawImage(img, (i % 3) * width, Math.floor(i / 3) * width, width, width)
          maps.needsUpdate = true
        }),
      )
    }
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      defines: mobile ? { MOBILE: 1 } : {},
      uniforms: uni,
      side: THREE.DoubleSide,
    })
    this.depthMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: shadowFragment,
      uniforms: { trees: uni.trees },
      side: THREE.DoubleSide,
      colorWrite: false,
    })
    const base = new Batch()
    terrain(base)
    this.ground = this.add(base.finish())
    this.finish = new Finish(uni, mobile ? 0 : Math.min(small ? 2 : 4, renderer.capabilities.maxSamples), mobile)
    this.streetDetails = []
    if (mobile) {
      this.mobile = new MobileCity(this, requestDraw)
      this.ready = Promise.all([...promises, this.mobile.start(pose)])
      return
    }
    this.add(paving())
    this.add(landmarks())
    this.add(deesse())
    for (const batch of downtown()) this.add(batch)
    for (const batch of quarters()) this.add(batch)
    for (const batch of civicDistrict()) this.add(batch)
    this.relief = new StreetRelief(this, small)
    for (const batch of districts()) {
      const mesh = this.add(batch)
      if (batch.distantCount) this.streetDetails.push([mesh.geometry, batch.distantCount])
    }
    for (const batch of district()) this.add(batch)
    this.worker = new Worker(globalThis.localFiles?.worker ?? './worker.js')
    promises.push(
      new Promise((resolve, reject) => {
        this.worker.onerror = reject
        this.worker.onmessage = ({ data }) => {
          if (data.error) reject(Error(data.error))
          else if (data.done) {
            resolve()
            this.worker.terminate()
          } else {
            this.add(data.batch)
            this.relief.index(data.fronts, data.fixtures)
            this.tall.push(...data.tall)
          }
        }
      }),
    )
    this.ready = Promise.all(promises).then(() => this.captureDistrict())
  }
  releaseContext() {
    // Detach Three.js disposal listeners while the old context is lost.
    // Otherwise evicting a tile later deletes its buffers in the new context.
    for (const mesh of this.scene.children) mesh.geometry.dispose()
    for (const mesh of this.finish.scene.children) mesh.geometry.dispose()
    this.shadows.dispose()
    this.reflection.dispose()
    this.finish.target.dispose()
    this.districtMap?.dispose()
    for (const { value } of Object.values(this.uniforms)) {
      if (value?.isTexture && !value.isRenderTargetTexture) value.dispose()
    }
    this.shadowCenter = null
  }
  captureDistrict() {
    const size = 1024
    const target = new THREE.WebGLRenderTarget(size, size, {
      depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType),
    })
    const camera = new THREE.OrthographicCamera(-512, 512, 512, -512, 0, 128)
    camera.position.set(730, 128, -42)
    camera.up.set(0, 0, -1)
    camera.lookAt(730, 0, -42)
    this.scene.overrideMaterial = this.depthMaterial
    this.renderer.setRenderTarget(target)
    this.renderer.render(this.scene, camera)
    this.renderer.setRenderTarget(null)
    this.scene.overrideMaterial = null
    this.uniforms.heights = { value: target.depthTexture }
    this.districtMap = target
  }
  // Reuse the station depth sampler on the west side to stay within WebGL's
  // 16 texture units. Render a short-range, half-resolution reflection only
  // while the camera is close to the water.
  reflectWater(x, y, z) {
    const u = this.uniforms
    if (!this.districtMap) return
    u.heights.value = this.districtMap.depthTexture
    u.mirror.value = 0
    const { position, aspect } = this.camera
    const waterfront = Math.min((-x - 380) / 150, (180 - z) / 140, (x + 1800) / 180)
    const port = Math.min((-x - 1650) / 150, (z + 100) / 100, (1740 - z) / 130, (x + 4608) / 160)
    const fade = Math.min(1, (132 - position.y) / 45, Math.max(waterfront, port))
    if (fade <= 0) return
    const { width, height } = this.renderer.domElement
    this.reflection.setSize(Math.ceil(width * 0.5), Math.ceil(height * 0.5))
    const c = this.virtualCamera
    c.aspect = aspect
    c.fov = this.camera.fov
    c.view = this.camera.view
    c.far = 355
    c.position.set(position.x, 0.08 - position.y, position.z)
    c.lookAt(x, 0.08 - y, z)
    c.updateProjectionMatrix()
    c.projectionMatrix.elements[5] *= -1
    u.mirror.value = -1
    this.renderer.setRenderTarget(this.reflection)
    this.renderer.render(this.scene, c)
    this.renderer.setRenderTarget(null)
    u.heights.value = this.reflection.texture
    u.waterPixel.value.set(1 / width, 1 / height)
    u.mirror.value = fade
  }
  add({ positions, coords, colors, indices }) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new THREE.BufferAttribute(coords, 2))
    geometry.setAttribute('ink', new THREE.BufferAttribute(colors, 4))
    geometry.setIndex(new THREE.BufferAttribute(indices, 1))
    geometry.computeBoundingSphere()
    const obj = new THREE.Mesh(geometry, this.material)
    this.scene.add(obj)
    return obj
  }
  light(index) {
    const p = lights[index],
      u = this.uniforms
    u.sunDir.value.fromArray(p.dir).normalize()
    u.sunColor.value.fromArray(p.sun)
    u.ambient.value.fromArray(p.ambient)
    u.haze.value.fromArray(p.haze)
    u.warmth.value = index === 2 ? 1 : 0
    u.blue.value = index === 3 ? 1 : 0
    this.scene.background.setRGB(...p.haze, THREE.SRGBColorSpace)
    this.shadowCenter = null
  }
  updateShadow(x, z, distance) {
    const r = Math.max(194, distance * 1.23),
      c = this.sunCam,
      u = this.uniforms
    if (
      this.shadowCenter &&
      Math.hypot(x - this.shadowCenter.x, z - this.shadowCenter.z) < 0.22 * r &&
      Math.abs(r - this.shadowCenter.r) < 0.31 * r
    )
      return
    this.shadowCenter = { x, z, r }
    c.left = c.bottom = -r
    c.top = c.right = r
    c.far = r * 3 + 800
    c.position
      .copy(u.sunDir.value)
      .multiplyScalar(c.far / 2)
      .add(new THREE.Vector3(x, 0, z))
    c.lookAt(x, 0, z)
    c.updateMatrixWorld()
    c.updateProjectionMatrix()
    u.sunMatrix.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    u.bias.value = (r * 2) / this.size / c.far
    this.scene.overrideMaterial = this.depthMaterial
    this.ground.visible = false
    this.renderer.setRenderTarget(this.shadows)
    this.renderer.render(this.scene, c)
    this.renderer.setRenderTarget(null)
    this.ground.visible = true
    this.scene.overrideMaterial = null
  }
  pick(x, y) {
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(new THREE.Vector2(x, y), this.camera)
    return raycaster.intersectObjects(this.scene.children, false)[0]?.point
  }
  resize() {
    this.camera.aspect = innerWidth / innerHeight
    const pixels = this.mobile ? 650000 : 4100000
    const ratio = Math.min(devicePixelRatio, this.mobile ? 1.5 : 2, Math.sqrt(pixels / (innerWidth * innerHeight)))
    this.renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio)
    this.camera.updateProjectionMatrix()
  }
  draw({ x, z, y, angle, pitch, d }, beforeRender) {
    const camera = this.camera
    this.uniforms.zoom.value = d
    const rad = d * Math.cos(pitch)
    const cx = x + rad * Math.sin(angle),
      cz = z + rad * Math.cos(angle)
    let altitude = Math.max(orbitFloor(cx, cz), y + d * Math.sin(pitch))
    // Use the actual tower rectangles here. Circular buffers would lift the
    // camera above the street and hide the Tri Postal behind its own roof.
    if (cx > 570 && cx < 960 && altitude < 64) {
      const u = (cx - 613) * 0.9301 + (cz + 6) * 0.3672,
        v = (cz + 6) * 0.9301 - (cx - 613) * 0.3672
      for (let x of [28, 89, 150, 211, 271]) {
        const edge = Math.hypot(Math.max(0, Math.abs(u - x) - 13.4), Math.max(0, Math.abs(v + 20.6) - 21))
        altitude = Math.max(altitude, 62 - 6.2 * edge)
      }
    }
    // Keep the two narrow streets beside the Opéra open to a low camera.
    if (cx > 38 && cx < 190 && cz < 20 && cz > -145) {
      const u = (cx - 109.52) * 0.87949 + (cz + 28.41) * 0.47591
      const v = (cz + 28.41) * 0.87949 - (cx - 109.52) * 0.47591
      const edge = Math.hypot(Math.max(0, Math.abs(u) - 18.8), Math.max(0, Math.abs(v + 33.41) - 33.41))
      const tower = Math.hypot(cx - 71.75, cz + 59.4)
      altitude = Math.max(altitude, (v < -38 ? 39 : 33) - edge * 6.72, 80 - 6.12 * Math.max(0, tower - 8.2))
    }
    // Lift gradually near towers so a low orbit doesn't cut through a roof.
    if (altitude < 115)
      for (const [tx, tz, h, r] of this.tall) {
        if (altitude > h + 4) continue
        const edge = Math.max(0, Math.hypot(cx - tx, cz - tz) - r)
        altitude = Math.max(altitude, h + 4 - edge * 1.7)
      }
    // At aerial distances preserve depth precision between the asphalt,
    // markings and the underlying orthoimage, which can be centimetres apart.
    const near = Math.min(48, Math.max(0.9, (altitude - 135) * 0.19))
    // Ease into a narrower portrait of the bronze at the closest orbit.
    // Keep the normal street lens for the base and the square as a whole.
    const bronze = Math.hypot(x + 4.9, y - 14, z - 25.2)
    const fov = 42 - 15 * Math.max(0, 1 - bronze / 3) * Math.max(0, Math.min(1, (15 - d) / 4.7))
    if (near !== camera.near || camera.fov !== fov) {
      camera.fov = fov
      camera.near = near
      camera.updateProjectionMatrix()
    }
    for (const [geometry, coarse] of this.streetDetails) {
      const { center, radius } = geometry.boundingSphere
      const distance = Math.hypot(center.x - cx, center.z - cz, altitude - center.y) - radius
      geometry.setDrawRange(0, distance < 335 ? Infinity : coarse)
    }
    if (this.mobile) this.mobile.update(x, z, d)
    else this.relief.update(cx, cz, altitude)
    camera.position.set(cx, altitude, cz)
    camera.lookAt(x, y, z)
    camera.updateMatrixWorld()
    beforeRender?.(camera)
    this.updateShadow(x, z, d)
    this.reflectWater(x, y, z)
    this.finish.draw(this.renderer, this.scene, camera)
  }
}
