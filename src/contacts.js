import * as T from 'three'

// A single scene render supplies both colour and depth. The last pass estimates
// occlusion in a small neighbourhood. Samples fall off in world units so the
// outline of a distant building does not cast a dark halo onto the sky.
export function contactLight(renderer, camera) {
  const size = new T.Vector2()
  let target
  const uniforms = {
    frame: { value: null },
    zbuf: { value: null },
    clip: { value: new T.Vector2(camera.near, camera.far) },
    projection: { value: new T.Vector2() },
    px: { value: new T.Vector2() },
    strength: { value: 1 },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 st;
      void main(){
        st=uv; gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      uniform sampler2D frame,zbuf;
      uniform vec2 clip,projection,px;
      uniform float strength;
      float depth(vec2 uv){
        float z=texture2D(zbuf,uv).r;
        return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
      }
      vec3 viewPos(vec2 uv){
        float w=depth(uv);
        return vec3((2.*uv-1.)*projection*w,-w);
      }
      float visibility(vec2 coord,vec3 center,vec3 normal){
        vec3 ray=viewPos(coord)-center;
        float dist2=dot(ray,ray);
        float cosine=dot(ray,normal)*inversesqrt(max(1.e-7,dist2));
        return max(0.,cosine-.088)*(1.-smoothstep(.004,.225,dist2));
      }
      void main(){
        vec3 col=texture2D(frame,st).rgb;
        vec3 point=viewPos(st);
        vec3 raw=cross(dFdx(point),dFdy(point));
        vec3 normal=raw*inversesqrt(max(1.e-14,dot(raw,raw)));
        if(point.z> -45.){
          float span=clamp(.23/(-point.z*projection.y*px.y),3.5,43.);
          float occ=0.;
          vec2 dir=vec2(.894427,.447214);
          for (int i=0;i<8;i++){
             vec2 delta=round(dir*(1.+span*(float(i)+.15)/8.))*px;
             occ+=visibility(st+delta,point,normal)+visibility(st-delta,point,normal);
             dir=mat2(.36238,.93203,-.93203,.36238)*dir;
          }
          float occlusion=clamp(occ*.098,0.,.48)*(1.-smoothstep(21.,43.,-point.z));
          col*=1.-strength*occlusion*vec3(1.,.966,.843);
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  })
  const stage = new T.Scene()
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  stage.add(quad)
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  renderer.info.autoReset = false
  return (scene, low, indoor) => {
    renderer.info.reset()
    renderer.getDrawingBufferSize(size)
    const { x: w, y: h } = size
    if (low || w * h > 4120000 || matchMedia('(pointer:coarse)').matches || !w || !h) {
      if (target) {
        target.dispose()
        target = null
      }
      renderer.render(scene, camera)
      return
    }
    if (!target) {
      target = new T.WebGLRenderTarget(w, h, {
        samples: Math.min(4, renderer.capabilities.maxSamples),
        colorSpace: T.SRGBColorSpace,
        depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
      })
      uniforms.frame.value = target.texture
      uniforms.zbuf.value = target.depthTexture
    }
    target.setSize(w, h)
    uniforms.px.value.set(1 / w, 1 / h)
    uniforms.projection.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5])
    uniforms.strength.value = indoor ? 0.93 : 0.63
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(stage, flat)
  }
}
