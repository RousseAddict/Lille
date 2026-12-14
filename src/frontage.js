import { tint, CURTAIN, PANEL } from './geometry.js'

// Each UV cell spans a complete bay and storey. The same grid positions
// the masonry, glass and lamps at a distance and the close-up joinery.
export const HOUSE = 47,
  FLATS = 48,
  OFFICE = 49,
  INFIRMARY = 50,
  STRIP = 51,
  DEPOT = 52,
  WARD = 53,
  FLEMISH = 56,
  ASHLAR = 57

const stone = 0xe1d9c8,
  charcoal = 0x394048
const bricks = [0x9a4633, 0x813e30, 0xb46340, 0xc58963, 0x9d5443, 0x93412f, 0x89493d, 0xb67851]
const render = [0xe4dccc, 0xbead98, 0xe5e3d6, 0xb87c5b, 0xada4a1, 0xd0beab, 0xe6dfcf, 0xab8c7a]
export function facadeColor(kind, seed) {
  if (kind === ASHLAR)
    return [0xe3d9c6, 0xd6c7b3, 0xe7d8bb, 0xc5baa6, 0xe5d4b9, 0xe2c5a5, 0xd8d1bb, 0xcbc3b6][seed % 8]
  if (kind === HOUSE || kind === INFIRMARY || kind === FLEMISH) return bricks[seed % 8]
  if (kind === DEPOT) return [0x747f83, 0xb0aaa0, 0xa95c41, 0xb0b2af][seed % 4]
  return render[seed % 8]
}

export function modules(w, h, kind) {
  // The archive stores decimetres, but worker messages use Float32. Keep
  // half-storey ties (e.g. 8.2 / 3.28) identical on either side of transfer.
  h = Math.round(h * 10) / 10
  const width =
    kind === FLEMISH
      ? 2.42
      : kind === ASHLAR
        ? 2.86
        : kind === DEPOT
          ? 5.6
          : kind === HOUSE
            ? 2.58
            : kind === STRIP
              ? 4.26
              : kind === OFFICE
                ? 3.92
                : 3.12
  return [
    Math.max(1, Math.round(w / width)),
    kind === DEPOT
      ? 1
      : Math.max(
          1,
          Math.round(
            h /
              (kind === FLEMISH
                ? 3.28
                : kind === ASHLAR
                  ? 3.53
                  : kind === INFIRMARY
                    ? 3.76
                    : kind === HOUSE || kind === FLATS
                      ? 3.13
                      : 3.57),
          ),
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
const flemish = [0.278, 0.204],
  ashlar = [0.291, 0.185]
function aperture(kind) {
  return kind === FLEMISH ? flemish : kind === ASHLAR ? ashlar : openings[kind - HOUSE]
}
export const facadeShader = `
    if((k>=${HOUSE} && k<=${WARD}) || k==${FLEMISH} || k==${ASHLAR}){
      bool old=k==${FLEMISH} || k==${ASHLAR};
      bool home=k==${HOUSE}, block=k==${FLATS}, brick=home||k==${FLEMISH}||k==${INFIRMARY}, service=k==${DEPOT};
      vec2 dims=k==${FLEMISH}?vec2(${flemish}):k==${ASHLAR}?vec2(${ashlar}):home?vec2(${house}):block?vec2(${flats}):k==${OFFICE}?vec2(${office}):k==${INFIRMARY}?vec2(${infirmary}):k==${STRIP}?vec2(${strip}):service?vec2(${depot}):vec2(${ward});
      vec2 cell=floor(coord), uv=fract(coord);
      float room=roomHash(cell+floor(tint.rb*97.));
      bool door=(home||block||old) && cell.x==0. && cell.y==0.;
      if(door)dims=vec2(.217,.037);
      float head=service?.82:old?.818:home?.839:.851;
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
        if(k==${ASHLAR}){
          vec2 courses=coord*vec2(3.,8.);
          courses.x+=.5*mod(floor(courses.y),2.);
          vec2 edge=abs(fract(courses)-.5);
          float joint=smoothstep(.46,.5,max(edge.x,edge.y));
          albedo*=.95+.08*roomHash(floor(courses))-.105*joint*(1.-smoothstep(.11,.62,fwidth(courses.y)));
        }
        if(service)albedo*=.91+.084*cos(uv.x*133.)*(1.-smoothstep(.006,.046,aa.x));
      }
      if(old){
        vec3 stone=k==${FLEMISH}?vec3(.83,.74,.57):vec3(.91,.842,.724);
        vec2 surround=smoothstep(-aa,aa,edge+vec2(.045,.036));
        albedo=mix(albedo,stone*.95,surround.x*surround.y);
        if(uv.y>.85 && uv.y<.918 && abs(q.x)<dims.x+.063){
          float key=1.-smoothstep(.032,.048,abs(q.x));
          albedo=mix(stone*.82,stone*1.15,key);
          albedo*=.95+.05*cos(125.*q.x);
        }
        if(uv.y>.947)albedo=mix(albedo,stone,.67);
        if(cell.y==0.&&uv.y<.14)albedo*=vec3(.53,.56,.61);
      }
      albedo*=.96+.066*noise(floor(world.xz*57.+world.y*24.));
      if(cell.y==0.)albedo*=mix(.53,1.,smoothstep(.075,.178,uv.y));
      vec3 frame=old?vec3(.83,.798,.72):brick?vec3(.91,.833,.71):block?vec3(.847,.826,.807):vec3(.307,.342,.356);
      vec3 rim=mix(frame,frame*.41,smoothstep(.007,.029,m));
      float bars=old?3.:service?6.:k==${STRIP}?4.:k==${OFFICE}||k==${INFIRMARY}?3.:2.;
      vec2 guv=vec2(.5+q.x/(dims.x*2.),q.y/(head-dims.y));
      float upright=abs(fract(guv.x*bars+.5)-.5)/bars;
      vec2 sash=smoothstep(.014-aa,.014+aa,vec2(upright,abs(guv.y-.727)));
      float pane=inner.x*inner.y*mix(sash.x*sash.y,.89,smoothstep(.042,.14,aa.x));
      if(old && !door){
        float crossbar=abs(fract(guv.y*5.+.5)-.5);
        pane*=mix(.41,1.,smoothstep(.011,.058,crossbar));
      }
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
      if(home||block||old)curtains=max(curtains,step(.31,room)*smoothstep(.268,.432,abs(guv.x-.5)));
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
    [a, sill] = aperture(kind)
  if (kind === FLEMISH || kind === ASHLAR) {
    periodTrim(f, w, h, bays, levels, seed % 8, front, kind === FLEMISH, a, sill)
    return
  }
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

// Match the sill, head, door and sash dimensions in the distant material.
// The mouldings are streamed for nearby streets and quieter court elevations.
function periodTrim(f, w, h, n, floors, seed, front, brick, a, sill) {
  const span = w / n,
    step = h / floors,
    trimColor = tint(stone, 0.93 + 0.023 * (seed % 4))
  const join = [0x25453d, 0x573e35, 0x494d57, 0x722f30, 0x263648, 0x5f5246, 0x30413c, 0x3f565c][seed]
  trim(f, 0, h - 0.193, w, 0.184, 0.25, trimColor)
  trim(f, 0, 0.096, w, 0.26, 0.076, 0x736f67)
  if (front) {
    trim(f, 0, h - 0.323, w, 0.109, 0.166, tint(trimColor, 0.84))
    f.box(w / 2 - 0.116, 0.142, 0.164, 0.092, 0.115, h - 0.223, 0x515359)
    for (let j = 0; j < n * 4; j++)
      f.face(((j + 0.5 - n * 2) * span) / 4, 0.124, h - 0.441, 0.158, 0.121, trimColor)
  }
  for (let k = 0; k < floors; k++) {
    const y = k * step,
      head = y + 0.818 * step
    if (k && front) trim(f, 0, y - 0.073, w, 0.107, 0.148, trimColor)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * span,
        door = !i && !k
      const half = span * (door ? 0.217 : a),
        bottom = door ? 0.146 : y + step * sill
      const d = front ? 0.146 : 0.091
      if (door) {
        f.face(x, 0.057, bottom, half * 2, step * 0.532, join)
        if (front) {
          const c = tint(join, 1.43)
          for (let s of [-1, 1])
            for (let row = 0; row < 2; row++) {
              const u = x + s * half * 0.476,
                v = bottom + step * (0.051 + 0.241 * row)
              f.face(u, 0.077, v, half * 0.78, 0.197 * step, c)
              f.face(u, 0.089, v + 0.054, half * 0.624, 0.197 * step - 0.113, join)
            }
          f.face(x, 0.096, 1.01, half * 0.673, 0.058, 0xe3b66a)
          f.box(x + half * 0.756, 0.122, 1.147, 0.056, 0.093, 0.186, 0xdabb80)
        }
        trim(f, x, 0.061, half * 2 + 0.34, 0.089, 0.284, 0x938b82)
      } else {
        trim(f, x, bottom - 0.096, half * 2 + 0.313, 0.107, d + 0.093, trimColor)
        if (front && (k > 0 || brick)) {
          f.face(x, 0.061, bottom, 0.051, head - bottom, trimColor)
          f.face(x, 0.065, bottom + 0.712 * (head - bottom), 2 * half, 0.058, trimColor)
        }
      }
      for (const s of [-1, 1]) {
        const u = x + s * half
        f.face(u + s * 0.062, d, bottom, 0.124, head - bottom, trimColor)
        f.b.quad(
          f.p(u, bottom, 0.003),
          f.p(u, bottom, d),
          f.p(u, head, d),
          f.p(u, head, 0.003),
          tint(trimColor, 0.62),
        )
      }
      trim(f, x, head, half * 2 + 0.248, 0.128, d + 0.021, trimColor)
      if (!front) continue
      if (brick) {
        f.box(x, 0.096, head - 0.058, 0.163, 0.213, 0.294, trimColor, 0, 0.293, 0.226)
        if (seed % 2)
          for (let s of [-1, 1]) f.face(x + s * half, 0.164, head - 0.058, 0.198, 0.272, trimColor)
      } else {
        trim(f, x, head + 0.165, half * 2 + 0.402, 0.111, 0.258, trimColor)
        if (k > 0 && (seed + i) % 3 !== 0) {
          const length = half * 2 + 0.192
          trim(f, x, bottom - 0.135, length + 0.14, 0.136, 0.411, trimColor)
          f.face(x, 0.391, bottom + 0.476, length, 0.068, charcoal)
          for (let j = -4; j <= 4; j++) f.face(x + (length * j) / 8, 0.395, bottom, 0.031, 0.512, charcoal)
        }
      }
    }
  }
}
