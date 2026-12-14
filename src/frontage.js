import { tint, CURTAIN, PANEL } from './geometry.js'

// Each UV cell spans a complete bay and storey. The same grid positions
// the masonry, glass and lamps at a distance and the close-up joinery.
export const HOUSE = 47,
  FLATS = 48,
  OFFICE = 49,
  INFIRMARY = 50,
  STRIP = 51,
  DEPOT = 52,
  WARD = 53

const stone = 0xe1d9c8,
  charcoal = 0x394048
const bricks = [0x9a4633, 0x813e30, 0xb46340, 0xc58963, 0x9d5443, 0x93412f, 0x89493d, 0xb67851]
const render = [0xe4dccc, 0xbead98, 0xe5e3d6, 0xb87c5b, 0xada4a1, 0xd0beab, 0xe6dfcf, 0xab8c7a]
export function facadeColor(kind, seed) {
  if (kind === HOUSE || kind === INFIRMARY) return bricks[seed % 8]
  if (kind === DEPOT) return [0x747f83, 0xb0aaa0, 0xa95c41, 0xb0b2af][seed % 4]
  return render[seed % 8]
}

export function modules(w, h, kind) {
  const width =
    kind === DEPOT ? 5.6 : kind === HOUSE ? 2.58 : kind === STRIP ? 4.26 : kind === OFFICE ? 3.92 : 3.12
  return [
    Math.max(1, Math.round(w / width)),
    kind === DEPOT
      ? 1
      : Math.max(
          1,
          Math.round(h / (kind === INFIRMARY ? 3.76 : kind === HOUSE || kind === FLATS ? 3.13 : 3.57)),
        ),
  ]
}

// Half width and sill level within the bay. These are shared with the shader.
const openings = [
  [0.267, 0.212],
  [0.311, 0.231],
  [0.417, 0.216],
  [0.39, 0.252],
  [0.469, 0.249],
  [0.384, 0.52],
  [0.233, 0.282],
]
const [house, flats, office, infirmary, strip, depot, ward] = openings
export const facadeShader = `
    if(k>=${HOUSE} && k<=${WARD}){
      bool home=k==${HOUSE}, block=k==${FLATS}, brick=home||k==${INFIRMARY}, service=k==${DEPOT};
      vec2 dims=home?vec2(${house}):block?vec2(${flats}):k==${OFFICE}?vec2(${office}):k==${INFIRMARY}?vec2(${infirmary}):k==${STRIP}?vec2(${strip}):service?vec2(${depot}):vec2(${ward});
      vec2 cell=floor(coord), uv=fract(coord);
      float room=roomHash(cell+floor(tint.rb*97.));
      bool door=(home||block) && cell.x==0. && cell.y==0.;
      if(door)dims=vec2(.217,.037);
      float head=service?.82:home?.839:.851;
      vec2 q=vec2(uv.x-.5,uv.y-dims.y);
      vec2 edge=vec2(dims.x-abs(q.x),min(q.y,head-uv.y));
      vec2 aa=clamp(.51*fwidth(coord),.002,.16);
      vec2 reveal=smoothstep(-aa,aa,edge);
      vec2 inner=smoothstep(vec2(.031)-aa,vec2(.031)+aa,edge);
      float opening=reveal.x*reveal.y;
      float m=min(edge.x,edge.y);
      float joints=0.;
      if(brick){
        vec2 grid=coord*vec2(home?11.:13.,home?39.:45.);
        grid.x+=.5*mod(floor(grid.y),2.);
        float grout=smoothstep(.391,.488,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
        float fade=1.-smoothstep(.32,.95,fwidth(grid.y));
        albedo*=.92+.143*roomHash(floor(grid));
        albedo+=fade*grout*vec3(.141,.161,.142);
        if(home && uv.y>.854 && uv.y<.929 && abs(q.x)<dims.x+.074)
          albedo=mix(albedo,vec3(.74,.593,.464),.44+.17*cos(uv.x*126.));
      }else{
        vec2 seam=min(uv,1.-uv);
        joints=max(1.-smoothstep(.0,.014+aa.x,seam.x),1.-smoothstep(.0,.009+aa.y,seam.y));
        albedo*=.964+.047*room-.214*joints;
        if(service)albedo*=.91+.084*cos(uv.x*133.)*(1.-smoothstep(.006,.046,aa.x));
      }
      albedo*=.96+.066*noise(floor(world.xz*57.+world.y*24.));
      if(cell.y==0.)albedo*=mix(.53,1.,smoothstep(.075,.178,uv.y));
      vec3 frame=brick?vec3(.91,.833,.71):block?vec3(.847,.826,.807):vec3(.307,.342,.356);
      vec3 rim=mix(frame,frame*.41,smoothstep(.007,.029,m));
      float bars=service?6.:k==${STRIP}?4.:k==${OFFICE}||k==${INFIRMARY}?3.:2.;
      vec2 guv=vec2(.5+q.x/(dims.x*2.),q.y/(head-dims.y));
      float upright=abs(fract(guv.x*bars+.5)-.5)/bars;
      vec2 sash=smoothstep(.014-aa,.014+aa,vec2(upright,abs(guv.y-.727)));
      float pane=inner.x*inner.y*mix(sash.x*sash.y,.89,smoothstep(.042,.14,aa.x));
      vec3 ray=reflect(-eye,normal);
      float skyAmount=smoothstep(-.11,.42,ray.y);
      float fresnel=pow(1.-sat(dot(eye,normal)),3.);
      vec3 glass=mix(vec3(.096,.136,.155),vec3(.427,.565,.66),.13+skyAmount*.52+fresnel*.32);
      // Recessed side walls and ceiling, viewed through the sash.
      vec2 slope=vec2(dot(eye.xz,vec2(normal.z,-normal.x)),eye.y)/max(.21,dot(eye,normal));
      vec2 back=guv-.33*slope;
      float inside=1.-smoothstep(.422,.493,max(abs(back.x-.5),abs(back.y-.5)));
      glass*=(.78+.57*room)*(.82+.18*inside);
      glass+=vec3(.099,.077,.052)*inside*step(.82,back.y);
      glass+=.162*textureLod(sky,vec2(atan(ray.x,-ray.z)/6.283185+.5,.114+max(ray.y,0.)*1.52),2.).rgb;
      float curtains=step(.57,room)*step(.47+.26*roomHash(cell+3.),guv.y);
      if(home||block)curtains=max(curtains,step(.31,room)*smoothstep(.268,.432,abs(guv.x-.5)));
      glass=mix(glass,vec3(.65,.61,.526)*(.91+.08*sin((home?guv.x:guv.y)*95.)),curtains*.72);
      if(door && guv.y<.61)glass=vec3(.135,.195,.198);
      float recess=.64+.36*smoothstep(.02,.098,min(edge.x,head-uv.y));
      albedo=mix(albedo,rim,opening);
      albedo=mix(albedo,glass*recess,pane);
      gloss=pane*.38;
      emission=blue*pane*recess*(.047+step(.64,room)*.67)*vec3(.97,.697,.427);
    }
`

function loading(f, x, sx, h, k) {
  const width = sx * 0.693,
    y = Math.min(h * 0.71, 4.1)
  f.face(x, 0.044, 0.074, width + 0.36, y, charcoal)
  f.face(x, 0.09, 0.11, width, y - 0.21, k % 2 ? 0x858685 : 0x637683, PANEL, 0, 0, 1, 3.9)
  for (let j = 0.33; j < y - 0.14; j += 0.29) f.face(x, 0.124, j, width, 0.04, 0x474d53)
  for (const s of [-1, 1]) f.box(x + s * (width * 0.5 + 0.099), 0.184, 0.12, 0.156, 0.375, y, stone)
  f.box(x, 0.45, y + 0.07, width + 0.66, 1.16, 0.132, charcoal)
}

// Model the real returns of the surround and sill with three visible planes.
// The faces on the back of each moulding are inside the building.
function trim(f, x, y, w, h, d, col) {
  f.face(x, d, y, w, h, col)
  f.slab(x, d * 0.5, y + h, w, d, col)
  f.slab(x, d * 0.5, y, w, d, tint(col, 0.66))
}
export function joinery(f, w, h, kind, bays, levels, seed, front, base = 0) {
  const sx = w / bays,
    sy = h / levels,
    [a, sill] = openings[kind - HOUSE]
  const house = kind === HOUSE,
    flats = kind === FLATS,
    old = kind === INFIRMARY
  const frame = house || old || flats ? stone : seed % 3 ? 0xe5e5df : 0x939b9b
  trim(f, 0, base + h - 0.197, w, 0.223, house ? 0.285 : 0.248, house || old ? stone : charcoal)
  if (!base) trim(f, 0, 0.04, w, 0.219, 0.077, 0x686660)
  if (kind === DEPOT) {
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5 - bays / 2) * sx
      if (i) f.box(x - sx * 0.5, 0.109, 0.06, 0.159, 0.284, h - 0.122, charcoal)
      if (front && sx > 3.65 && (i + seed) % 3 === 0) loading(f, x, sx, h, i)
    }
    return
  }
  if (house) f.box(w / 2 - 0.121, 0.106, 0.2, 0.094, 0.154, h - 0.33, charcoal)
  const ribbon = kind === STRIP || kind === OFFICE
  for (let k = 0; k < levels; k++) {
    const y = base + k * sy,
      foot = y + sy * sill
    if (ribbon || old) trim(f, 0, foot - 0.143, w, 0.137, old ? 0.228 : 0.32, frame)
    if ((house || flats) && k) trim(f, 0, y - 0.126, w, 0.103, 0.108, frame)
    for (let j = 0; j < bays; j++) {
      const x = (j + 0.5 - bays / 2) * sx
      const door = !j && !k && !base && (house || flats)
      if (door) {
        const bw = sx * 0.454
        f.box(x, 0.128, 0.058, bw + 0.189, 0.32, 0.126, stone)
        for (const sign of [-1, 1])
          f.box(x + sign * (bw / 2 + 0.033), 0.068, 0.146, 0.112, 0.176, sy * 0.823, frame)
        f.face(x, 0.093, 0.163, bw - 0.07, sy * 0.53, [0x244e4a, 0x632f2a, 0x414656, 0x573c30][seed % 4])
        f.face(x, 0.13, sy * 0.393, bw * 0.32, 0.066, 0xc4a961)
        if (front && w > 4.5) f.box(x, 0.324, sy * 0.857, bw + 0.43, 0.768, 0.127, charcoal)
        continue
      }
      if (!ribbon && !old) trim(f, x, foot - 0.102, sx * (a * 2 + 0.093), 0.114, 0.201, stone)
      if ((!ribbon || j % 2 === 0) && sx > 1.85) {
        const top = y + sy * (house ? 0.84 : 0.851)
        for (const s of [-1, 1]) {
          const l = x + s * (sx * a + 0.022)
          const d = old ? 0.14 : 0.096
          f.face(l, d, foot, 0.089, top - foot, frame)
          const p = l - s * 0.0445
          f.b.quad(f.p(p, foot, 0), f.p(p, foot, d), f.p(p, top, d), f.p(p, top, 0), tint(frame, 0.66))
        }
        trim(f, x, top - 0.019, sx * a * 2 + 0.138, 0.093, 0.146, frame)
      }
      if (front && flats && k && sx > 2.4 && (j + seed) % 3 === 0) {
        const width = sx * 0.823
        f.box(x, 0.393, foot - 0.127, width, 0.87, 0.14, stone)
        for (let m = 0; m < 5; m++) f.face(x, 0.849, foot + 0.124 + m * 0.185, width, 0.061, charcoal)
        for (const s of [-1, 1]) f.box(x + s * width * 0.484, 0.82, foot, 0.057, 0.073, 0.979, charcoal)
      }
    }
  }
  if (ribbon)
    for (let i = 1; i < bays; i += kind === STRIP ? 3 : 2)
      f.box((i - bays / 2) * sx, 0.109, base, 0.157, 0.326, h, frame)
  if (!base && front && !flats && !house && w > 12 && sy > 2.73) {
    const bw = Math.min(4.37, sx * 1.32),
      x = (bays % 2 === 0 ? 0.5 : 0) * sx
    f.box(x, 0.102, 0.071, bw, 0.283, sy * 0.85, charcoal)
    f.face(x, 0.258, 0.204, bw - 0.28, sy * 0.717, 0x597988, CURTAIN, seed % 71, 0, 4, 1)
    for (const s of [-1, 1]) f.box(x + s * 0.102, 0.349, 0.803, 0.049, 0.093, 0.67, stone)
    f.box(x, 0.57, sy * 0.876, bw + 0.485, 1.34, 0.156, frame)
    f.face(x, 0.28, 1.31, bw - 0.22, 0.095, stone)
  }
}
