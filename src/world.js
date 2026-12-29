import { sunlight } from './lighting.js'
import { contactLight } from './contacts.js'
import { residentialStreet } from './residentialStreet.js'
import { lifeStreet } from './lifeStreet.js'
import * as T from 'three'
import { sculpture } from './map.js'
import { Space } from './physics.js'
import { Kit, rand, tau } from './art.js'
import { avenue } from './avenue.js'
import { landscape } from './ground.js'
import { gates } from './gates.js'
import { campusBuildings } from './buildings.js'
import { garden } from './garden.js'
function makeSky() {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      mist: { value: 0 },
      evening: { value: 0 },
      sunDir: { value: new T.Vector3() },
    },
    vertexShader: `
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
    fragmentShader: `
 varying vec3 dir;
 uniform float time,mist,evening; uniform vec3 sunDir;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(dir);float h=max(d.y,0.);
 vec3 c=mix(vec3(.88,.964,1.),vec3(.039,.39,.99),smoothstep(.0,.38,h));
 vec2 q=d.xz/(h+.06)*1.3+time*.004;
 float cloud=noise(q)*.62+noise(q*2.2)*.24+noise(q*5.)*.095+noise(q*12.)*.045;
 float shine = max(0.,dot(sunDir,d));
 vec3 amber=mix(vec3(1.,.53,.285),vec3(.762,.286,.284),smoothstep(.02,.24,h));
 amber=mix(amber,vec3(.079,.106,.368),smoothstep(.1,.58,h));
 amber+=vec3(1.,.46,.14)*pow(shine,17.)*.84;
 c=mix(c,amber,evening);
 float vapor=smoothstep(.535,.736,cloud)*smoothstep(.025,.19,h);
 vec3 cloudColor=mix(vec3(.998,.996,1.),mix(vec3(1.,.685,.362),vec3(.527,.259,.446),smoothstep(.524,.731,cloud)),evening);
 c=mix(c,cloudColor,vapor);
 c+=vec3(1.,.89,.54)*pow(shine,76.)*.56;
 c+=vec3(1.,.972,.8)*smoothstep(.9988,.99925,shine)*1.83;
 gl_FragColor=vec4(mix(c,vec3(.57,.69,.78)*(1.-evening*.51),mist),1.);
 #include <colorspace_fragment>
 }`,
  })
  return new T.Mesh(new T.SphereGeometry(455, 32, 24), material)
}
export function createWorld() {
  const mobile = matchMedia('(pointer: coarse)').matches
  let low = mobile
  try {
    const saved = localStorage.getItem('naiwa.quality')
    if (saved) low = saved === 'low'
  } catch {}
  const renderer = new T.WebGLRenderer({
    canvas: document.querySelector('#world'),
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(63, 1, 0.065, 490)
  const climate = { rain: false, low, evening: false }
  function resize() {
    const limit = mobile
      ? climate.low
        ? Math.min(1.12, Math.sqrt(780000 / Math.max(1, innerWidth * innerHeight)))
        : 1.36
      : climate.low
        ? 0.86
        : 1.6
    renderer.setPixelRatio(Math.min(devicePixelRatio, limit))
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.fov = 63 + Math.min(13, Math.max(0, (1 - camera.aspect) * 24))
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize', resize)
  resize()
  scene.background = new T.Color(0xc7e9fa)
  scene.fog = new T.FogExp2(0xc2e8fd, 0.0111)
  const sky = makeSky(),
    sun = new T.DirectionalLight(0xffedd5, 2.15),
    hemi = new T.HemisphereLight(0xe1f2ff, 0xffdecb, 1.91)
  sun.castShadow = true
  const shadowSize = mobile ? 1024 : 2048
  sun.shadow.mapSize.set(shadowSize, shadowSize)
  Object.assign(sun.shadow.camera, { left: -24, right: 24, bottom: -24, top: 24, near: 0.5, far: 114 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00024
  sun.shadow.normalBias = 0.027
  sun.shadow.radius = 2.5
  scene.add(sky, hemi, sun, sun.target)
  const out = new T.Group(),
    space = new Space(true),
    kit = new Kit(out, space)
  const gear = new T.Group(),
    gearKit = new Kit(gear, space)
  gear.position.set(sculpture[0], 2.56, sculpture[1])
  gear.rotation.y = -Math.PI * 0.17
  out.add(gear)
  landscape(out, kit)
  campusBuildings(kit)
  avenue(out, kit)
  const welcome = gates(kit)
  garden(kit, gearKit)
  residentialStreet(out, kit)
  const locker = lifeStreet(out, kit)
  kit.flush()
  gearKit.flush()
  scene.add(out)
  const light = sunlight({ scene, sky, sun, hemi, out, kit, climate })
  const finish = contactLight(renderer, camera)
  function draw(p, time, interior = false, courtyard = false) {
    out.visible = !interior
    sky.visible = true
    if (!interior) kit.update(p, climate.low ? 0.75 : 1)
    light(p, time, interior, courtyard)
    sun.castShadow = (!interior || courtyard) && !climate.low
    sky.position.copy(camera.position)
    finish(scene, climate.low, interior)
  }
  return { renderer, scene, camera, draw, resize, space, kit, out, climate, gear, welcome, locker }
}
