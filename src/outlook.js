// A light exterior shell outside physically open window bays. Local +Z points
// away from the room. Distances and façade directions come from the campus map.
import * as T from 'three'
import { Kit } from './art.js'
import { buildings, byId, half } from './map.js'
import { elevation } from './relief.js'

export const weatherAtWindow = { value: new T.Vector3() }
const glass = new T.ShaderMaterial({
  uniforms: { weatherAtWindow },
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  vertexShader: `
 varying vec2 st; varying float edge; flat varying float seed;
 void main(){
  st=uv;
  vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.);
  vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);
  edge=pow(max(0.,1.-abs(dot(n,normalize(-pos.xyz)))),3.);
  seed=dot(instanceMatrix[3].xyz,vec3(.75,.43,1.65));
  gl_Position=projectionMatrix*pos;
 }`,
  fragmentShader: `
 varying vec2 st; varying float edge; flat varying float seed;
 uniform vec3 weatherAtWindow;
 void main(){
  float sun=weatherAtWindow.x,wet=weatherAtWindow.y,t=weatherAtWindow.z;
  float streak=st.x+st.y*.311;
  float shade=max(0.,1.-13.*min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
  float strip=(1.-smoothstep(.058,.062,abs(streak-.31)))+(1.-smoothstep(.011,.016,abs(streak-.408)));
  float light=.064+.205*edge+.052*shade+.083*strip;
  vec3 ink=mix(vec3(.57,.855,1.),vec3(1.,.634,.408),sun);
  if(wet>.01){
   vec2 grid=vec2(st.x*41.,st.y*13.);
   float key=fract(sin(floor(grid.x)+seed)*1431.179);
   grid.y+=key*71.+t*(.7+key*1.93);
   vec2 d=fract(grid)-.5;
   float bead=1.-smoothstep(.039,.131,length(d*vec2(1.,1.5)));
   float tail=(1.-smoothstep(.013,.067,abs(d.x)))*(1.-smoothstep(0.,.35,d.y))*step(0.,d.y);
   light+=wet*(.111+(.45*bead+.20*tail)*smoothstep(.51,.68,key));
   ink=mix(ink,vec3(.63,.821,.946),wet);
  }
  gl_FragColor=vec4(ink,light);
  #include <colorspace_fragment>
 }`,
})
const detail = new T.MeshLambertMaterial()
detail.onBeforeCompile = (shader) => {
  shader.uniforms.weatherAtWindow = weatherAtWindow
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform vec3 weatherAtWindow;')
    .replace(
      '#include <opaque_fragment>',
      `
  float sunset=weatherAtWindow.x,rain=weatherAtWindow.y;
  float haze=smoothstep(12.,149.,length(vViewPosition))*0.57;
  vec3 sky=mix(vec3(.62,.81,.949),vec3(1.,.45,.22),sunset);
  sky=mix(sky,vec3(.41,.578,.659)*mix(1.,.65,sunset),rain);
  outgoingLight*=mix(vec3(1.34,1.46,1.36),vec3(.75,.451,.531),sunset);
  outgoingLight*=mix(1.,.69,rain);
  // A few occupied windows on the facing buildings.
  if(diffuseColor.b > diffuseColor.r*1.57 && diffuseColor.b<.38){
    outgoingLight+=vec3(1.,.575,.167)*sunset*.67;
  }
  outgoingLight=mix(outgoingLight,sky,haze);
  #include <opaque_fragment>`,
    )
}
detail.customProgramCacheKey = () => 'window-neighbourhood'
function neighbours(k, host, angle, depth, floor) {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  for (const b of buildings) {
    if (b.id === host.id) continue
    const dx = b.x - host.x,
      dz = b.z - host.z
    const x = dx * c - dz * s,
      z = dx * s + dz * c - depth
    const a = b.a - angle,
      sa = Math.abs(Math.sin(a)),
      ca = Math.abs(Math.cos(a))
    const breadth = b.w * ca + b.d * sa,
      reach = b.d * ca + b.w * sa
    if (z < reach * 0.5 + 2.4 || z - reach * 0.5 > 116 || Math.abs(x) > z * 1.64 + 0.5 * breadth + 19) continue
    const y = elevation(b.x, b.z) - elevation(host.x, host.z) - floor
    const h = b.eaves || Math.max(2, b.n) * 4.04
    const facade = b.style === 'dorm' ? 0xbf654b : b.id === 'library' ? 0xe5ddc9 : 0xc77c60
    const stone = 0xffe9cc
    k.frame(x, z, a)
    k.box(0, y + (h - 8) / 2, 0, b.w, h + 8, b.d, facade)
    k.box(0, y + h + 0.12, 0, b.w + 1, 0.59, b.d + 1, stone)
    k.box(0, y + h + 1.1, 0, b.w * 0.44, 1.95, b.d * 0.52, 0xc9ab91)
    for (let j = 0; j < b.n; j++) {
      const v = y + ((j + 0.55) * h) / b.n
      k.box(0, v - 1.53, 0, b.w + 0.83, 0.29, b.d + 0.71, stone)
      for (let f = 0; f < 4; f++) {
        // Render only the two faces seen from this room.
        const n = a + f * half,
          ns = Math.sin(n),
          nc = Math.cos(n)
        if (x * ns + z * nc > 4) continue
        const width = f % 2 ? b.d : b.w,
          off = (f % 2 ? b.w : b.d) * 0.5
        const count = Math.max(1, Math.round(width / 3.94)),
          step = width / count
        for (let i = 0; i < count; i++) {
          const u = (i - (count - 1) / 2) * step,
            cx = Math.cos(f * half) * u + Math.sin(f * half) * off,
            cz = -Math.sin(f * half) * u + Math.cos(f * half) * off
          k.box(cx, v, cz, step * 0.772, 2.43, 0.225, stone, f * half)
          k.box(cx, v, cz, step * 0.691, 2.182, 0.26, (i + j * 3) % 7 < 3 ? 0x5d899e : 0x4b7a95, f * half)
          k.box(cx, v, cz, 0.082, 2.187, 0.292, stone, f * half)
        }
      }
    }
  }
  k.frame()
}
function garden(parent, host, orientation, x, z, yaw, floor) {
  const wall = host.annex ? byId[host.house] : host
  const group = new T.Group(),
    k = new Kit(group)
  group.position.set(x, 0, z)
  group.rotation.y = yaw
  parent.add(group)
  neighbours(k, wall, wall.a + orientation * half, (Math.abs(orientation) % 2 ? wall.w : wall.d) / 2, floor)
  k.box(0, -floor - 0.395, 91, 379, 0.67, 182, 0x89b964)
  k.box(0, -floor - 0.039, 4, 134, 0.107, 7.98, 0xe3cda9)
  k.box(0, -floor - 0.061, 13, 134, 0.17, 7.79, 0x84919c)
  for (let n = -6; n <= 6; n++) {
    const x = 8.486 * n + Math.sin(orientation * n + wall.x) * 0.878,
      z = 8.513 + Math.sin(1.14 * n + wall.z) * 0.452,
      h = (n % 3) * 0.35 + 4.6 + (floor > 6 ? (n === 0 ? 1.95 : 4.09) : 0)
    k.cyl(x, h * 0.482 - floor, z, 0.413, h, 0.413, 0x885738)
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 1.44,
        v = h + 1 - floor - Math.abs(j) * 0.73
      k.beam([x, 1.82 - floor, z], [u, v, z + 0.45 * j], 0.32, 0x825538)
      k.shape('crown', u, v, z + 0.45 * j, 3.872, 3.54, 4.47, [0x46833c, 0x7fa940, 0x588839][j + 1], j)
    }
    if (n % 3 !== 1) {
      for (let i = 0; i < 6; i++) {
        const px = x + 1.07 * (i - 2.5),
          pz = z + 0.5 * Math.sin(i * 3.4)
        k.shape('rock', px, 0.357 - floor, pz, 1.88, 1.02, 1.41, i % 2 ? 0x589639 : 0x90bb4d, i * 0.61)
        k.ball(px, 0.918 - floor, pz - 0.145, 0.286, 0.281, 0.276, i % 3 ? 0xff8b79 : 0xffcd61)
      }
    }
    const ridge = 20 + Math.sin(n * 45) * 9
    k.shape(
      'rock',
      n * 27,
      -floor - 2,
      154 + 13 * Math.cos(n * 0.823),
      58,
      2 * ridge,
      43,
      n % 2 ? 0x608e98 : 0x7ba9a1,
      n * 0.84,
    )
    for (let i = 0; i < 6; i++) {
      const u = n * 11 + i * 2,
        v = 26 + 6 * Math.sin(u * 0.187)
      k.shape('crown', u, 2.38 - floor, v, 6.14, 6 + Math.sin(u) * 2, 5.87, i % 2 ? 0x509064 : 0x7dae50, u * 0.368)
    }
  }
  k.flush()
  group.traverse((o) => {
    if (o.isMesh) {
      o.material = detail
      o.castShadow = o.receiveShadow = false
    }
  })
}
const frame = 0xf9f0da
export function sideWindows(k, b, s) {
  const x = s * 9
  k.box(x, 0.715, 0, 0.31, 1.55, 20, frame)
  k.box(x, 4.224, 0, 0.31, 0.929, 20, frame)
  let end = -10
  for (const z of [-7, -2.5, 2, 6.5]) {
    const edge = z - 1.86
    k.box(x, 2.64, (end + edge) * 0.5, 0.31, 2.35, edge - end, frame)
    end = z + 1.86
    k.box(s * 8.706, 1.456, z, 0.589, 0.136, 4.03, 0xc4956d)
    for (const j of [-1, 0, 1]) {
      k.box(s * 8.865, 2.647, z + 1.822 * j, 0.21, 2.374, 0.105, 0x557478)
      k.box(s * 8.737, 2.647, z + 1.822 * j, 0.062, 2.374, 0.075, frame)
    }
    for (const y of [1.53, 3.34, 3.75]) k.box(s * 8.819, y, z, 0.207, 0.087, 3.756, frame)
    k.box(s * 8.729, 2.26, z + 0.106, 0.075, 0.276, 0.047, 0x445f63)
    k.shape('plane', s * 8.94, 2.638, z, 3.718, 2.301, 1, 0xffffff, -s * half, 0, 0, glass)
  }
  k.box(x, 2.64, (10 + end) / 2, 0.31, 2.35, 10 - end, frame)
  garden(k.group, b, s, x, 0, s * half, b.floorHeight ?? (b.upstairs ? 4.42 : b.room === 'library' ? 2.874 : 0))
}
export function balconyView(k, host) {
  garden(k.group, host, 2, 0, -4.968, Math.PI, 8.12)
}
