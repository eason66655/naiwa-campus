import { weatherAtWindow } from './outlook.js'
import * as T from 'three'
import { grade } from './relief.js'

// A single shared twilight value changes the sky, lamp halos and all window materials.
const twilight = { value: 0 }
export function glazing(mat) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.twilight = twilight
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nflat varying vec3 panes;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        // Do not interpolate the seed. Perspective interpolation can vary the
        // last bits within a triangle and make the same room flicker.
        panes=vec3(1.);
        #ifdef USE_INSTANCING
        panes=vec3(max(1.,floor(length(instanceMatrix[0].xyz)/3.1+0.16)),
                   max(1.,floor(length(instanceMatrix[1].xyz)/3.9+0.22)),
                   dot(instanceMatrix[3].xyz,vec3(5.131,8.893,.716)));
        #endif`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nflat varying vec3 panes; uniform float twilight;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
      #ifdef USE_MAP
        vec2 pane = vMapUv * panes.xy;
        float seed = fract(sin(dot(floor(pane),vec2(121.1,71.3))+panes.z)*153.127);
        float interior = smoothstep(.42,.49,seed);
        vec2 edge = abs(fract(pane)-.5);
        float softMask = 1.-smoothstep(.424,.509,max(edge.x,edge.y));
        float shine = (.59+.31*seed)*softMask*interior;
        float softBox = smoothstep(.72,.75,fract(pane.y))*(1.-smoothstep(.765,.81,fract(pane.y)))
                    *(1.-smoothstep(.13,.19,abs(fract(pane.x)-.5)));
        vec3 lamp = mix(vec3(1.,.485,.129),vec3(1.,.866,.59),seed);
        totalEmissiveRadiance += twilight*lamp*shine*(.767+.42*softBox);
        totalEmissiveRadiance += vec3(.018,.045,.071)*(.25+.75*fract(pane.y))*(1.-twilight*.69);
      #endif`,
      )
  }
  mat.customProgramCacheKey = () => 'campus-panes-v1'
  return mat
}

// Only two draw calls for all nearby pools of light and camera-facing lamp glows.
function lamplight(parent, bulbs) {
  const count = bulbs.length
  if (!count) return () => {}
  const material = (halo) =>
    new T.ShaderMaterial({
      uniforms: { twilight },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
      varying vec2 mark; varying float fade;
      void main(){
        mark=uv*2.-1.;
        vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.);
        ${
          halo
            ? `vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        pos=center+vec4(mark*length(instanceMatrix[0].xyz)*.5,0.,0.);`
            : ''
        }
        fade=1.-smoothstep(32.,81.,-pos.z);
        gl_Position=projectionMatrix*pos;
      }`,
      fragmentShader: `
      varying vec2 mark; varying float fade; uniform float twilight;
      void main(){
       float shape=max(0.,1.-length(mark));
       float strength=${halo ? '(.27*shape*shape*shape+.12*pow(shape,7.))' : '(.085*shape*shape)'};
       gl_FragColor=vec4(1.,.718,.32,twilight*fade*strength);
       #include <colorspace_fragment>
      }`,
    })
  const plane = new T.PlaneGeometry(1, 1),
    flares = new T.InstancedMesh(plane, material(true), count)
  const pools = new T.InstancedMesh(plane, material(false), count)
  const obj = new T.Object3D()
  for (const mesh of [flares, pools]) {
    mesh.frustumCulled = false
    parent.add(mesh)
  }
  flares.name = '灯球柔光'
  pools.name = '路面灯影'
  return (pos, level, low) => {
    pools.visible = flares.visible = level > 0.015
    if (!flares.visible) return
    let i = 0
    for (const [x, y, z, base, r] of bulbs) {
      if ((x - pos.x) ** 2 + (z - pos.z) ** 2 > (low ? 40 : 90) ** 2) continue
      obj.position.set(x, y, z)
      obj.rotation.set(0, 0, 0)
      obj.scale.setScalar(r * 4.17 + 1.38)
      obj.updateMatrix()
      flares.setMatrixAt(i, obj.matrix)
      obj.position.set(x, base + 0.096, z)
      obj.rotation.set(-Math.PI / 2 - grade(x, z, 0), 0, grade(x, z, Math.PI / 2), 'YZX')
      obj.scale.set(7.37, 7.37, 1)
      obj.updateMatrix()
      pools.setMatrixAt(i++, obj.matrix)
    }
    flares.count = pools.count = i
    flares.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true
  }
}
const daySun = new T.Color(0xffefd4),
  eveningSun = new T.Color(0xffb16b)
const daySky = new T.Color(0xe3f2ff),
  eveningSky = new T.Color(0x939fdd)
const dayGround = new T.Color(0xffe5ce),
  eveningGround = new T.Color(0xffb998)
const dayHaze = new T.Color(0xc5e8fe),
  eveningHaze = new T.Color(0xffb091),
  stormHaze = new T.Color(0xadccd9)
const dayDir = new T.Vector3(-25, 43, -23),
  eveningDir = new T.Vector3(-52, 17, 21)
export function sunlight({ scene, sky, sun, hemi, out, kit, climate }) {
  const halos = lamplight(out, kit.bulbs)
  const dir = new T.Vector3()
  let sunset = 0,
    time = 0
  return (p, t, indoor, yard) => {
    const wet = climate.rain && (!indoor || yard),
      closed = indoor && !yard
    const dt = Math.min(0.1, Math.max(0, t - time))
    time = t
    sunset = T.MathUtils.damp(sunset, climate.evening ? 1 : 0, 2.37, dt)
    const dusk = closed ? 0.235 * sunset : sunset
    twilight.value = dusk
    weatherAtWindow.value.set(sunset, climate.rain ? 1 : 0, t)
    sky.material.uniforms.evening.value = sunset
    sky.material.uniforms.mist.value = climate.rain ? 0.83 : 0
    sky.material.uniforms.time.value = t
    scene.fog.color
      .copy(dayHaze)
      .lerp(eveningHaze, dusk)
      .lerp(stormHaze, wet ? 0.81 : 0)
    scene.fog.density = indoor ? 0 : wet ? 0.0083 : 0.00386 + 0.00118 * dusk
    sun.color.copy(daySun).lerp(eveningSun, dusk)
    hemi.color.copy(daySky).lerp(eveningSky, 0.94 * dusk)
    hemi.groundColor.copy(dayGround).lerp(eveningGround, 0.88 * dusk)
    sun.intensity = (wet ? 0.78 : yard ? 1.54 : indoor ? 0.68 : 2.07) * (1 - 0.235 * dusk)
    hemi.intensity = (yard ? 2.28 : indoor ? 2.65 : wet ? 2.28 : 1.91) * (1 - 0.16 * dusk)
    sun.target.position.set(Math.round(p.x), Math.round(p.y || 0), Math.round(p.z))
    dir.copy(dayDir).lerp(eveningDir, dusk)
    sun.position.copy(sun.target.position).add(dir)
    sky.material.uniforms.sunDir.value.copy(dir).normalize()
    if (!indoor) halos(p, dusk, climate.low)
  }
}
