import * as THREE from 'three'

const shader = `
uniform sampler2D imageMap,depthMap,sky;
uniform vec2 pixel;
uniform vec3 haze;
uniform mat4 projectionInv,viewInv;
uniform float focus, blue, warmth;
varying vec2 uv0;

vec3 unproject(vec2 uv) {
  float depth=texture2D(depthMap,uv).x;
  vec4 p=projectionInv*vec4(uv*2.-1.,depth*2.-1.,1.);
  return p.xyz/p.w;
}

float occlusion(vec3 p){
  vec3 dx=dFdx(p),dy=dFdy(p);
  vec3 normal=normalize(cross(dx,dy));
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float radius=clamp(5./(-p.z),pixel.y*6.,.09);
  float angle=seed*6.2831853;
  vec2 sampleDir=vec2(cos(angle),sin(angle));
  vec2 aspect=vec2(pixel.x/pixel.y,1.);
  float sum=0.;
  for(int i=0;i<14;i++){
    float scale=(float(i)+seed)/14.;
    vec2 uv=uv0+sampleDir*aspect*(pixel.y*1.4+scale*scale*radius);
    vec3 v=unproject(uv)-p;
    float d2=dot(v,v);
    sum+=max(dot(normal,v)*inversesqrt(d2+.0001)-.09,0.)/(1.+d2*.21);
    sampleDir=mat2(-.73737,.67549,-.67549,-.73737)*sampleDir;
  }
  return 1.-min(.46,sum*.11);
}
void main(){
  vec3 p=unproject(uv0);
  vec3 ray=mat3(viewInv)*normalize(p);
  float depth=-p.z;
  #ifndef MOBILE
  float ao=occlusion(p);
  #endif
  vec3 color=texture2D(imageMap,uv0).rgb;
  #ifndef MOBILE
  float blur=smoothstep(focus*1.35,focus*3.2,depth);
  if(blur>0. || depth<focus*.68){
    vec2 offset=pixel*(blur+.86*(1.-smoothstep(focus*.28,focus*.68,depth)));
    color=.24*color+.19*(texture2D(imageMap,uv0+offset).rgb+texture2D(imageMap,uv0-offset).rgb+
      texture2D(imageMap,uv0+offset*vec2(1.,-1.)).rgb+texture2D(imageMap,uv0+offset*vec2(-1.,1.)).rgb);
  }
  color*=mix(ao,1.,smoothstep(310.,1300.,depth));
  #endif
  if(depth>1900.){
    vec2 skyUV=vec2(atan(ray.x,-ray.z)/3.141593+.5,.12+1.52*ray.y);
    // The mirrored panorama wraps across the atan seam when facing south.
    vec3 clouds=textureLod(sky,skyUV,0.).rgb;
    clouds=mix(clouds*vec3(.78,.91,1.05),clouds,warmth);
    clouds*=mix(vec3(1.),vec3(.61,.65,.78),blue);
    vec3 dome=mix(haze,clouds,smoothstep(-.035,.085,ray.y));
    color=mix(color,dome,smoothstep(1900.,4500.,depth));
  }
  float lum=dot(color,vec3(.2126,.7152,.0722));
  color=mix(vec3(lum),color,1.09);
  color+=vec3(-.019,.008,.022)*(1.-smoothstep(.0,.53,lum));
  color*=1.-.22*dot(uv0-.5,uv0-.5);
  gl_FragColor=vec4(color,1.);
}`

export class Finish {
  constructor(uniforms, samples, mobile) {
    const depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType)
    this.target = new THREE.WebGLRenderTarget(1, 1, { depthTexture, samples })
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.scene = new THREE.Scene()
    this.uniforms = {
      imageMap: { value: this.target.texture },
      depthMap: { value: depthTexture },
      sky: uniforms.sky,
      haze: uniforms.haze,
      blue: uniforms.blue,
      warmth: uniforms.warmth,
      pixel: { value: new THREE.Vector2() },
      projectionInv: { value: null },
      viewInv: { value: null },
      focus: uniforms.zoom,
    }
    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
        defines: mobile ? { MOBILE: 1 } : {},
        fragmentShader: shader,
      }),
    )
    this.scene.add(quad)
  }
  draw(renderer, scene, camera) {
    const { width, height } = renderer.domElement
    this.target.setSize(width, height)
    const u = this.uniforms
    u.pixel.value.set(1 / width, 1 / height)
    u.projectionInv.value = camera.projectionMatrixInverse
    u.viewInv.value = camera.matrixWorld
    renderer.setRenderTarget(this.target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(this.scene, this.camera)
  }
}
